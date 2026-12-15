document.addEventListener("DOMContentLoaded", async () => {
  const form = document.querySelector("#reset-form");
  const message = document.querySelector("#form-message");
  const email = document.querySelector("#email");
  const button = form?.querySelector('button[type="submit"]');
  if (!form || !message || !email || !button) return;

  let captcha;
  try { captcha = await window.mountAuthCaptcha?.(document.querySelector("#reset-captcha")); }
  catch { message.textContent = "Security check is unavailable. Refresh the page and try again."; }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    const auth = window.cyberShieldAuth;
    if (!auth?.configured || !auth.client || !captcha) { message.textContent = "Password recovery is temporarily unavailable."; return; }
    button.disabled = true;
    try {
      const captchaToken = await captcha.token();
      const { error } = await auth.client.auth.resetPasswordForEmail(email.value.trim(), {
        redirectTo: `${window.location.origin}/update-password.html`,
        captchaToken
      });
      captcha.reset();
      if (error) throw error;
      message.className = "form-message success";
      message.textContent = "If the address is registered, a recovery link has been sent.";
    } catch {
      captcha?.reset();
      message.className = "form-message";
      message.textContent = "If the address is registered, a recovery link has been sent. If it does not arrive, try again later.";
    } finally { button.disabled = false; }
  });
});
