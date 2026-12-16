document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#login-form");
  const message = document.querySelector("#form-message");
  let captchaToken = "";
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  if (!form || !message || !auth) return;

  const captchaContainer = document.querySelector("#login-captcha") || form;
  auth.mountTurnstile(captchaContainer, (token) => { captchaToken = token; if (!token && captchaContainer?.dataset.turnstileError) message.textContent = auth.getTurnstileError(captchaContainer); }).then((ready) => {
    if (config.turnstileSiteKey && !ready) message.textContent = auth.getTurnstileError(captchaContainer);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    captchaToken = captchaToken || auth.getTurnstileToken(captchaContainer);
    if (config.turnstileSiteKey && !captchaToken) { auth.retryTurnstile(captchaContainer); message.textContent = captchaContainer?.dataset.turnstileError ? auth.getTurnstileError(captchaContainer) : "Complete the security check before signing in."; return; }

    const button = form.querySelector("button[type=submit]");
    const email = auth.normalizeEmail(document.querySelector("#email").value);
    const password = document.querySelector("#password").value;
    if (!auth.isValidEmail(email)) { message.textContent = "Enter a valid email address."; return; }
    const next = auth.getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
    button.disabled = true;
    button.textContent = "Signing in…";
    let passwordAuthenticated = false;
    const flowError = (code, stage, cause) => {
      const error = new Error(code);
      error.code = code;
      error.stage = stage;
      error.cause = cause;
      return error;
    };
    try {
      let signInResult;
      try {
        signInResult = await auth.withTimeout(auth.client.auth.signInWithPassword({
          email,
          password,
          options: { captchaToken: captchaToken || undefined }
        }));
      } catch (error) {
        throw flowError(error?.code === "request_timeout" ? "request_timeout" : "network_error", "password", error);
      }
      const { data, error } = signInResult || {};
      if (error) {
        error.stage = "password";
        throw error;
      }
      if (!data?.user || !data?.session) throw flowError("auth_session_missing", "password");
      passwordAuthenticated = true;
      if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return; }

      let mfaResult;
      try {
        mfaResult = await auth.withTimeout(auth.client.functions.invoke("email-mfa-start"));
      } catch (error) {
        throw flowError(error?.code === "request_timeout" ? "mfa_start_timeout" : "mfa_start_network_error", "mfa", error);
      }
      const { data: challenge, error: challengeError } = mfaResult || {};
      if (challengeError) throw flowError("mfa_start_failed", "mfa", challengeError);
      if (!challenge?.challengeId) throw flowError("mfa_start_failed", "mfa");
      sessionStorage.setItem("cybershield_mfa_challenge_id", challenge.challengeId);
      sessionStorage.setItem("cybershield_mfa_next", next);
      window.location.href = "mfa.html";
    } catch (error) {
      if (passwordAuthenticated) {
        // A password session is never usable until the server-side MFA check succeeds.
        try { await auth.withTimeout(auth.client?.auth.signOut(), 2000); } catch { /* Best-effort cleanup. */ }
      }
      const transportError = ["request_timeout", "network_error"].includes(error?.code || error?.message) || error instanceof TypeError;
      const fallback = error?.stage === "mfa"
        ? "Your password was accepted, but the additional verification could not start. No access was granted. Please try again later."
        : transportError
          ? "We could not complete sign-in. Check your connection and try again."
          : "Sign-in was not successful. Check your email and password, then try again.";
      message.textContent = auth.describeAuthError(error, fallback);
    } finally {
      button.disabled = false;
      button.innerHTML = "Sign in <span aria-hidden=\"true\">↗</span>";
      auth.resetTurnstile(captchaContainer);
      captchaToken = "";
    }
  });
});
