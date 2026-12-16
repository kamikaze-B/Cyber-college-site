document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#reset-form");
  const message = document.querySelector("#form-message");
  const turnstile = document.querySelector("#turnstile-reset") || document.querySelector("#reset-captcha");
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  let captchaToken = "";
  if (!form || !message || !auth) return;

  auth.mountTurnstile(turnstile, (token) => { captchaToken = token; if (!token && turnstile?.dataset.turnstileError) message.textContent = auth.getTurnstileError(turnstile); }).then((ready) => {
    if (config.turnstileSiteKey && !ready) message.textContent = auth.getTurnstileError(turnstile);
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (config.turnstileSiteKey && !captchaToken) { auth.retryTurnstile(turnstile); message.textContent = "Complete the security check before requesting a recovery link."; return; }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const email = auth.normalizeEmail(document.querySelector("#email").value);
    if (!auth.isValidEmail(email)) { button.disabled = false; message.textContent = "Enter a valid email address."; return; }
    try {
      const { error } = await auth.withTimeout(auth.client.auth.resetPasswordForEmail(email, {
        redirectTo: auth.getPageUrl("update-password.html"),
        captchaToken: captchaToken || undefined
      }));
      if (error) throw error;
      message.className = "form-message success";
      message.textContent = "If the address is registered, a recovery link has been sent.";
    } catch (error) {
      message.className = "form-message";
      message.textContent = auth.describeAuthError(error, "We could not send the recovery link. Please try again.");
    } finally {
      button.disabled = false;
      auth.resetTurnstile(turnstile);
      captchaToken = "";
    }
  });
});
