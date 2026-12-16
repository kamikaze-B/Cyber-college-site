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

  window.cyberShieldAuth.getPageUrl = function getPageUrl(filename) {
    return new URL(filename, window.location.href).href;
  };

  window.cyberShieldAuth.isValidEmail = function isValidEmail(value) {
    return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  window.cyberShieldAuth.isValidDisplayName = function isValidDisplayName(value) {
    return typeof value === "string" && value.length >= 1 && value.length <= 120 && !/[\u0000-\u001f\u007f]/.test(value);
  };

  let turnstileLoader = null;
  window.cyberShieldAuth.loadTurnstile = function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!config.turnstileSiteKey) return Promise.reject(new Error("turnstile_not_configured"));
    if (turnstileLoader) return turnstileLoader;
    turnstileLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const timeoutId = window.setTimeout(() => reject(new Error("turnstile_timeout")), 10000);
      script.onload = () => { window.clearTimeout(timeoutId); window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile_api_unavailable")); };
      script.onerror = () => { window.clearTimeout(timeoutId); reject(new Error("turnstile_network_error")); };
      document.head.appendChild(script);
    });
    return turnstileLoader.catch((error) => { turnstileLoader = null; throw error; });
  };

  window.cyberShieldAuth.mountTurnstile = function mountTurnstile(container, onChange) {
    if (!container || !config.turnstileSiteKey) return Promise.resolve(false);
    container._turnstileOnChange = onChange;
    return window.cyberShieldAuth.loadTurnstile().then((turnstile) => new Promise((resolve, reject) => {
      try {
        const widgetId = turnstile.render(container, {
          sitekey: config.turnstileSiteKey,
          callback: (token) => onChange(token),
          "expired-callback": () => { delete container.dataset.turnstileError; onChange(""); },
          "error-callback": (errorCode) => { container.dataset.turnstileError = String(errorCode || "turnstile_error"); onChange(""); }
        });
        container.dataset.widgetId = widgetId;
        resolve(true);
      } catch (error) { reject(error); }
    })).catch((error) => { container.dataset.turnstileError = error?.message || "turnstile_mount_error"; return false; });
  };

  window.cyberShieldAuth.getTurnstileError = function getTurnstileError(container) {
    const code = container?.dataset.turnstileError;
    if (code === "110200") return "This local hostname is not allowlisted for the production Turnstile key. Add 127.0.0.1 in Cloudflare, or open this page with ?turnstile=test using the matching test server configuration.";
    if (code === "200500") return "Cloudflare Turnstile could not load its iframe. Check blockers and the network connection.";
    return code ? `Cloudflare Turnstile error: ${code}. Reload the page and try again.` : "The security check could not load. Check the connection and try again.";
  };

  window.cyberShieldAuth.retryTurnstile = function retryTurnstile(container) {
    if (!container || !config.turnstileSiteKey) return Promise.resolve(false);
    if (container.dataset.widgetId) {
      window.cyberShieldAuth.resetTurnstile(container);
      return Promise.resolve(true);
    }
    return window.cyberShieldAuth.mountTurnstile(container, container._turnstileOnChange || (() => {}));
  };

  window.cyberShieldAuth.withTimeout = function withTimeout(promise, timeoutMs = 15000) {
    let timeoutId;
    const timeout = new Promise((_, reject) => {
      timeoutId = window.setTimeout(() => reject(new Error("request_timeout")), timeoutMs);
    });
    return Promise.race([promise, timeout]).finally(() => window.clearTimeout(timeoutId));
  };

  window.cyberShieldAuth.resetTurnstile = function resetTurnstile(container) {
    const widgetId = container?.dataset.widgetId;
    if (widgetId && window.turnstile) window.turnstile.reset(widgetId);
  };

  window.cyberShieldAuth.getTurnstileToken = function getTurnstileToken(container) {
    const widgetId = container?.dataset.widgetId;
    if (!widgetId || !window.turnstile || typeof window.turnstile.getResponse !== "function") return "";
    return window.turnstile.getResponse(widgetId) || "";
  };

  window.cyberShieldAuth.describeAuthError = function describeAuthError(error, fallback) {
    const code = error?.code || error?.name || "";
    if (code === "captcha_failed") return "The security check was rejected by Supabase. Verify the Turnstile secret and site key match in Supabase Auth settings.";
    if (code === "invalid_credentials") return "Sign-in was not successful. Check your email and password, then try again.";
    if (code === "auth_session_missing") return "Sign-in did not return a valid session. Please try again.";
    if (code === "mfa_start_failed") return "Your password was accepted, but the additional verification service is unavailable. No access was granted. Please try again later.";
    if (code === "mfa_start_timeout") return "Your password was accepted, but the additional verification took too long to start. No access was granted. Please try again.";
    if (code === "mfa_start_network_error") return "Your password was accepted, but the additional verification could not connect. No access was granted. Check your connection and try again.";
    if (code === "redirect_not_allowed") return "The recovery redirect is not allowlisted in Supabase Auth URL Configuration.";
    if (code === "email_address_invalid") return "This email address cannot receive mail from the configured provider.";
    if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "Too many requests. Wait a few minutes and try again.";
    if (code === "request_timeout") return "The request took too long. Check your connection and try again.";
    if (code === "network_error" || code === "Failed to fetch") return "The network connection failed. Check your connection and try again.";
    return fallback;
  };

  const guestLinks = document.querySelectorAll("[data-auth-guest]");
  const userLinks = document.querySelectorAll("[data-auth-user]");
  async function syncNavigation() {
    if (!client) return;
    let data;
    try { ({ data } = await window.cyberShieldAuth.withTimeout(client.auth.getUser())); } catch { return; }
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
    let score = password.length >= 12 ? 2 : password.length >= 8 ? 1 : 0;
    if (diversity >= 3) score += 1;
    if (password.length >= 20) score += 1;
    if (common || repeated || predictable) score = Math.max(0, score - 2);
    const level = score >= 3 ? "strong" : score >= 1 ? "medium" : "weak";
    const recommendations = [];
    if (password.length < 12) recommendations.push("Use at least 12 characters.");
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
    let data;
    try { ({ data } = await window.cyberShieldAuth.withTimeout(client.auth.getUser())); } catch {
      window.location.replace("login.html?next=profile.html");
      return null;
    }
    if (!data.user) { window.location.href = "login.html?next=profile.html"; return null; }
    if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return null; }
    let mfaAccess, mfaError;
    try {
      ({ data: mfaAccess, error: mfaError } = await window.cyberShieldAuth.withTimeout(client
        .from("email_mfa_access")
        .select("verified_until")
        .eq("user_id", data.user.id)
        .maybeSingle()));
    } catch { mfaError = new Error("mfa_access_timeout"); }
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
      try { await window.cyberShieldAuth.withTimeout(client.auth.signOut(), 8000); }
      finally { window.location.replace("login.html?timeout=1"); }
    };
    activityHandler = () => {
      if (sessionTimeoutId !== null) window.clearTimeout(sessionTimeoutId);
      sessionTimeoutId = window.setTimeout(expireSession, SESSION_IDLE_TIMEOUT_MS);
    };
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach((eventName) => window.addEventListener(eventName, activityHandler, { passive: true }));
    activityHandler();
  };
})();
