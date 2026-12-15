(function () {
  const config = window.CYBERSHIELD_SUPABASE || {};
  const key = config.publishableKey || config.anonKey || "";
  const configured = config.url && key && !config.url.includes("YOUR_") && !key.includes("YOUR_");
  const client = configured && window.supabase ? window.supabase.createClient(config.url, key) : null;
  window.cyberShieldAuth = { client, configured };

  window.cyberShieldAuth.getSafeNextPath = function getSafeNextPath(value) {
    if (typeof value !== "string" || !value || value.startsWith("//") || /^[a-z][a-z\d+.-]*:/i.test(value)) return "profile.html";
    return value.replace(/^\/+/, "") || "profile.html";
  };

  window.cyberShieldAuth.normalizeEmail = function normalizeEmail(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
  };

  window.cyberShieldAuth.isValidEmail = function isValidEmail(value) {
    return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  window.cyberShieldAuth.isValidDisplayName = function isValidDisplayName(value) {
    return typeof value === "string" && value.length >= 1 && value.length <= 120 && !/[\u0000-\u001f\u007f]/.test(value);
  };

  if (config.turnstileSiteKey && !window.turnstile) {
    const turnstileScript = document.createElement("script");
    turnstileScript.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    turnstileScript.defer = true;
    document.head.appendChild(turnstileScript);
  }

  window.cyberShieldAuth.mountTurnstile = function mountTurnstile(container, onChange) {
    if (!container || !config.turnstileSiteKey) return Promise.resolve(false);
    return new Promise((resolve) => {
      const startedAt = Date.now();
      const tryRender = () => {
        if (window.turnstile) {
          const widgetId = window.turnstile.render(container, {
            sitekey: config.turnstileSiteKey,
            callback: (token) => onChange(token),
            "expired-callback": () => onChange(""),
            "error-callback": () => onChange("")
          });
          container.dataset.widgetId = widgetId;
          resolve(true);
          return;
        }
        if (Date.now() - startedAt >= 10000) { resolve(false); return; }
        window.setTimeout(tryRender, 100);
      };
      tryRender();
    });
  };

  window.cyberShieldAuth.resetTurnstile = function resetTurnstile(container) {
    const widgetId = container?.dataset.widgetId;
    if (widgetId && window.turnstile) window.turnstile.reset(widgetId);
  };

  window.cyberShieldAuth.describeAuthError = function describeAuthError(error, fallback) {
    const code = error?.code || error?.name || "";
    if (code === "captcha_failed") return "The security check was rejected by Supabase. Verify the Turnstile secret and site key match in Supabase Auth settings.";
    if (code === "redirect_not_allowed") return "The recovery redirect is not allowlisted in Supabase Auth URL Configuration.";
    if (code === "email_address_invalid") return "This email address cannot receive mail from the configured provider.";
    if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "Too many requests. Wait a few minutes and try again.";
    return fallback;
  };

  const guestLinks = document.querySelectorAll("[data-auth-guest]");
  const userLinks = document.querySelectorAll("[data-auth-user]");
  async function syncNavigation() {
    if (!client) return;
    const { data } = await client.auth.getUser();
    guestLinks.forEach((link) => { link.hidden = Boolean(data.user); });
    userLinks.forEach((link) => { link.hidden = !data.user; });
  }
  syncNavigation();

  window.passwordScore = function passwordScore(value) {
    const password = value || "";
    const common = /password|qwerty|letmein|welcome|admin|123456/i.test(password);
    const repeated = /(.)\1{3,}/.test(password);
    const predictable = /^(.)\1*$|^(0123|1234|abcd|asdf)/i.test(password);
    const diversity = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length;
    let score = password.length >= 15 ? 2 : password.length >= 10 ? 1 : 0;
    if (diversity >= 3) score += 1;
    if (password.length >= 20) score += 1;
    if (common || repeated || predictable) score = Math.max(0, score - 2);
    const level = score >= 3 ? "strong" : score >= 1 ? "medium" : "weak";
    const recommendations = [];
    if (password.length < 15) recommendations.push("Use at least 15 characters.");
    if (common || predictable) recommendations.push("Avoid common words and predictable patterns.");
    if (repeated) recommendations.push("Avoid repeated characters.");
    if (diversity < 3) recommendations.push("Mix words with a few different character types.");
    if (!recommendations.length) recommendations.push("Good length and variety. Keep it unique to this account.");
    return { level, recommendations };
  };

  document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.togglePassword);
      if (!input) return;
      const visible = input.type === "text";
      input.type = visible ? "password" : "text";
      button.textContent = visible ? "Show" : "Hide";
      button.setAttribute("aria-label", visible ? "Show password" : "Hide password");
    });
  });

  window.requireAuth = async function requireAuth() {
    if (!client) {
      window.location.replace("login.html?next=profile.html");
      return null;
    }
    const { data } = await client.auth.getUser();
    if (!data.user) { window.location.href = "login.html?next=profile.html"; return null; }
    if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return null; }
    const { data: mfaAccess, error: mfaError } = await client
      .from("email_mfa_access")
      .select("verified_until")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (mfaError || !mfaAccess || Date.parse(mfaAccess.verified_until) <= Date.now()) {
      window.location.replace(`mfa.html?next=${encodeURIComponent(window.cyberShieldAuth.getSafeNextPath(window.location.pathname.split("/").pop()))}`);
      return null;
    }
    window.cyberShieldAuth.startSessionTimeout();
    return data.user;
  };

  const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
  let sessionTimeoutId = null;
  let activityHandler = null;

  window.cyberShieldAuth.stopSessionTimeout = function stopSessionTimeout() {
    if (sessionTimeoutId !== null) window.clearTimeout(sessionTimeoutId);
    sessionTimeoutId = null;
    if (activityHandler) {
      ["pointerdown", "keydown", "touchstart", "scroll"].forEach((eventName) => window.removeEventListener(eventName, activityHandler));
      activityHandler = null;
    }
  };

  window.cyberShieldAuth.startSessionTimeout = function startSessionTimeout() {
    if (!client || sessionTimeoutId !== null) return;
    const expireSession = async () => {
      window.cyberShieldAuth.stopSessionTimeout();
      await client.auth.signOut();
      window.location.replace("login.html?timeout=1");
    };
    activityHandler = () => {
      if (sessionTimeoutId !== null) window.clearTimeout(sessionTimeoutId);
      sessionTimeoutId = window.setTimeout(expireSession, SESSION_IDLE_TIMEOUT_MS);
    };
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach((eventName) => window.addEventListener(eventName, activityHandler, { passive: true }));
    activityHandler();
  };
})();
