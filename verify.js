document.addEventListener("DOMContentLoaded", () => {
  const email = document.querySelector("#email");
  const form = document.querySelector("#verify-form");
  const message = document.querySelector("#form-message");
  const resend = document.querySelector("#resend");
  const turnstile = document.querySelector("#turnstile-verify");
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  let captchaToken = "";
  if (!email || !form || !message || !resend || !auth) return;

  email.value = auth.normalizeEmail(sessionStorage.getItem("cybershield_pending_email") || "");
  auth.mountTurnstile(turnstile, (token) => { captchaToken = token; if (!token && turnstile?.dataset.turnstileError) message.textContent = auth.getTurnstileError(turnstile); }).then((ready) => {
    if (config.turnstileSiteKey && !ready) message.textContent = auth.getTurnstileError(turnstile);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (!auth.isValidEmail(auth.normalizeEmail(email.value))) { message.textContent = "Enter a valid email address."; return; }
    try {
      const { error } = await auth.withTimeout(auth.client.auth.verifyOtp({
        email: auth.normalizeEmail(email.value),
        token: document.querySelector("#code").value.trim(),
        type: "email"
      }));
      if (error) throw error;
      sessionStorage.removeItem("cybershield_pending_email");
      message.className = "form-message success";
      message.textContent = "Email verified. Redirecting to sign in…";
      window.setTimeout(() => { window.location.href = "login.html"; }, 700);
    } catch (error) {
      message.textContent = auth.describeAuthError(error, "That code is invalid or expired. Request a new code and try again.");
    }
  });

  resend.addEventListener("click", async () => {
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (config.turnstileSiteKey && !captchaToken) { auth.retryTurnstile(turnstile); message.textContent = "Complete the security check before requesting another code."; return; }
    resend.disabled = true;
    try {
      const { error } = await auth.withTimeout(auth.client.auth.resend({
        type: "signup",
        email: auth.normalizeEmail(email.value),
        options: {
          emailRedirectTo: auth.getPageUrl("verify.html"),
          captchaToken: captchaToken || undefined
        }
      }));
      if (error) throw error;
    } catch (error) {
      resend.disabled = false;
      message.textContent = auth.describeAuthError(error, "We could not resend the verification code. Please wait and try again.");
      auth.resetTurnstile(turnstile);
      captchaToken = "";
      return;
    }
    auth.resetTurnstile(turnstile);
    captchaToken = "";
    let seconds = 30;
    resend.textContent = `Resend in ${seconds}s`;
    const timer = window.setInterval(() => {
      seconds -= 1;
      resend.textContent = seconds ? `Resend in ${seconds}s` : "Resend code";
      if (!seconds) { window.clearInterval(timer); resend.disabled = false; }
    }, 1000);
    message.className = "form-message success";
    message.textContent = "A new verification code has been sent.";
  });
});
