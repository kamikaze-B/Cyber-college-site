document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#reset-form");
  const message = document.querySelector("#form-message");
  const turnstile = document.querySelector("#turnstile-reset") || document.querySelector("#reset-captcha");
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  let captchaToken = "";

  auth.mountTurnstile(turnstile, (token) => { captchaToken = token; });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (config.turnstileSiteKey && !captchaToken) { message.textContent = "Complete the security check before requesting a recovery link."; return; }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const email = auth.normalizeEmail(document.querySelector("#email").value);
    if (!auth.isValidEmail(email)) { button.disabled = false; message.textContent = "Enter a valid email address."; return; }
    const { error } = await auth.client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password.html`,
      captchaToken: captchaToken || undefined
    });
    button.disabled = false;
    auth.resetTurnstile(turnstile);
    captchaToken = "";
    message.className = `form-message ${error ? "" : "success"}`;
    message.textContent = error
      ? auth.describeAuthError(error, "We could not send the recovery link. Please try again.")
      : "If the address is registered, a recovery link has been sent.";
  });
});
