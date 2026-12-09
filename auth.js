(function () {
  const config = window.CYBERSHIELD_SUPABASE || {};
  const configured = config.url && config.anonKey && !config.url.includes("YOUR_") && !config.anonKey.includes("YOUR_");
  const client = configured && window.supabase ? window.supabase.createClient(config.url, config.anonKey) : null;
  window.cyberShieldAuth = { client, configured };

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
      const visible = input.type === "text";
      input.type = visible ? "password" : "text";
      button.textContent = visible ? "Show" : "Hide";
      button.setAttribute("aria-label", visible ? "Show password" : "Hide password");
    });
  });

  window.requireAuth = async function requireAuth() {
    if (!client) return null;
    const { data } = await client.auth.getUser();
    if (!data.user) { window.location.href = "login.html?next=profile.html"; return null; }
    if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return null; }
    return data.user;
  };
})();
