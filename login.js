document.addEventListener("DOMContentLoaded", async () => {
  const form = document.querySelector("#login-form");
  const message = document.querySelector("#form-message");
  const emailInput = document.querySelector("#email");
  const passwordInput = document.querySelector("#password");
  const button = form?.querySelector('button[type="submit"]');
  if (!form || !message || !emailInput || !passwordInput || !button) return;

  let captcha;
  try { captcha = await window.mountAuthCaptcha?.(document.querySelector("#login-captcha")); }
  catch { message.textContent = "Security check is unavailable. Refresh the page and try again."; }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    const auth = window.cyberShieldAuth;
    if (!auth?.configured || !auth.client || !captcha) { message.textContent = "Sign-in is temporarily unavailable. Please try again later."; return; }
    button.disabled = true;
    button.textContent = "Checking…";
    try {
      const captchaToken = await captcha.token();
      const { data, error } = await auth.client.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value,
        options: { captchaToken }
      });
      captcha.reset();
      if (error || !data?.user) { message.textContent = "Sign-in was not successful. Check your email and password, then try again."; return; }
      if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return; }
      const { data: assurance, error: assuranceError } = await auth.client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;
      const next = new URLSearchParams(window.location.search).get("next") || "profile.html";
      const safeNext = /^[a-zA-Z0-9_-]+\.html(?:\?[a-zA-Z0-9_=&%-]*)?$/.test(next) ? next : "profile.html";
      if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
        window.location.href = `mfa.html?next=${encodeURIComponent(safeNext)}`;
        return;
      }
      window.location.href = safeNext;
    } catch {
      captcha?.reset();
      message.textContent = "Sign-in is temporarily unavailable. Refresh the security check and try again.";
    } finally {
      button.disabled = false;
      button.innerHTML = 'Sign in <span aria-hidden="true">↗</span>';
    }
  });
});
