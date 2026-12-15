(function () {
  "use strict";

  const config = window.CYBERSHIELD_SUPABASE || {};
  const key = config.publishableKey || config.anonKey || "";
  const configured = Boolean(config.url && key && !config.url.includes("YOUR_") && !key.includes("YOUR_"));
  const client = configured && window.supabase ? window.supabase.createClient(config.url, key) : null;
  window.cyberShieldAuth = { client, configured };

  const guestLinks = document.querySelectorAll("[data-auth-guest]");
  const userLinks = document.querySelectorAll("[data-auth-user]");
  async function syncNavigation() {
    if (!client || !guestLinks.length && !userLinks.length) return;
    try {
      const { data, error } = await client.auth.getUser();
      const signedIn = !error && Boolean(data?.user);
      guestLinks.forEach((link) => { link.hidden = signedIn; });
      userLinks.forEach((link) => { link.hidden = !signedIn; });
    } catch {
      guestLinks.forEach((link) => { link.hidden = false; });
      userLinks.forEach((link) => { link.hidden = true; });
    }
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

  let turnstileLoader;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (turnstileLoader) return turnstileLoader;
    turnstileLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable"));
      script.onerror = () => reject(new Error("Turnstile could not load"));
      document.head.append(script);
    });
    return turnstileLoader;
  }

  window.mountAuthCaptcha = async function mountAuthCaptcha(container) {
    if (!container || !config.turnstileSiteKey) throw new Error("CAPTCHA is not configured.");
    const turnstile = await loadTurnstile();
    return new Promise((resolve, reject) => {
      let latestToken = "";
      let pendingResolve;
      let pending = new Promise((done) => { pendingResolve = done; });
      const widgetId = turnstile.render(container, {
        sitekey: config.turnstileSiteKey,
        callback: (token) => { latestToken = token; if (pendingResolve) pendingResolve(token); pendingResolve = null; },
        "expired-callback": () => { latestToken = ""; pending = new Promise((done) => { pendingResolve = done; }); },
        "error-callback": () => { latestToken = ""; pending = new Promise((done) => { pendingResolve = done; }); }
      });
      resolve({
        token: async () => latestToken || pending,
        reset: () => { latestToken = ""; pending = new Promise((done) => { pendingResolve = done; }); turnstile.reset(widgetId); },
        destroy: () => turnstile.remove(widgetId)
      });
    });
  };

  window.authErrorMessage = function authErrorMessage() {
    return "Не удалось выполнить запрос. Проверьте введённые данные и повторите попытку.";
  };

  window.requireAuth = async function requireAuth() {
    if (!client) return null;
    try {
      const { data, error } = await client.auth.getUser();
      if (error || !data?.user) { window.location.href = "login.html?next=" + encodeURIComponent(window.location.pathname.split("/").pop() || "profile.html"); return null; }
      if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return null; }
      const { data: assurance, error: assuranceError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) return null;
      if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
        const target = new URLSearchParams(window.location.search).get("next") || (window.location.pathname.split("/").pop() || "profile.html");
        window.location.href = "mfa.html?next=" + encodeURIComponent(target);
        return null;
      }
      return data.user;
    } catch {
      return null;
    }
  };
})();
