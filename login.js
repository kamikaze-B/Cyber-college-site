document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#login-form");
  const message = document.querySelector("#form-message");
  let captchaToken = "";
  const originalSignIn = window.cyberShieldAuth.client?.auth.signInWithPassword?.bind(window.cyberShieldAuth.client.auth);
  window.cyberShieldAuth.mountTurnstile(form, (token) => { captchaToken = token; });
  if (originalSignIn) {
    window.cyberShieldAuth.client.auth.signInWithPassword = (credentials) => originalSignIn({ ...credentials, options: { ...credentials.options, captchaToken: captchaToken || undefined } });
  }
  document.addEventListener("submit", (event) => {
    if (event.target === form && window.CYBERSHIELD_SUPABASE.turnstileSiteKey && !captchaToken) {
      event.preventDefault();
      message.textContent = "Complete the security check before signing in.";
    }
  }, true);
});

document.addEventListener("DOMContentLoaded", () => { const form = document.querySelector("#login-form"), message = document.querySelector("#form-message"); form.addEventListener("submit", async (event) => { event.preventDefault(); if (!window.cyberShieldAuth.configured) { message.textContent = "Supabase is not configured yet. Add the public project values to supabase-config.js."; return; } const button = form.querySelector("button[type=submit]"), email = document.querySelector("#email").value.trim(), password = document.querySelector("#password").value; button.disabled = true; button.textContent = "Signing in…"; const { data, error } = await window.cyberShieldAuth.client.auth.signInWithPassword({ email, password }); button.disabled = false; button.innerHTML = "Sign in <span aria-hidden=\"true\">↗</span>"; if (error || !data.user) { message.textContent = "Sign-in was not successful. Check your email and password, then try again."; return; } if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return; } window.location.href = new URLSearchParams(window.location.search).get("next") || "profile.html"; }); });
