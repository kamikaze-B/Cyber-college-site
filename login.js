document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#login-form");
  const message = document.querySelector("#form-message");
  let captchaToken = "";
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  const originalSignIn = auth.client?.auth.signInWithPassword?.bind(auth.client.auth);

  auth.mountTurnstile(document.querySelector("#login-captcha") || form, (token) => { captchaToken = token; });
  if (originalSignIn) {
    auth.client.auth.signInWithPassword = (credentials) => originalSignIn({
      ...credentials,
      options: { ...credentials.options, captchaToken: captchaToken || undefined }
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (config.turnstileSiteKey && !captchaToken) { message.textContent = "Complete the security check before signing in."; return; }

    const button = form.querySelector("button[type=submit]");
    const email = auth.normalizeEmail(document.querySelector("#email").value);
    const password = document.querySelector("#password").value;
    if (!auth.isValidEmail(email)) { message.textContent = "Enter a valid email address."; return; }
    const next = auth.getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
    button.disabled = true;
    button.textContent = "Signing in…";
    const { data, error } = await auth.client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      button.disabled = false;
      button.innerHTML = "Sign in <span aria-hidden=\"true\">↗</span>";
      message.textContent = "Sign-in was not successful. Check your email and password, then try again.";
      return;
    }
    if (!data.user.email_confirmed_at) { window.location.href = "verify.html"; return; }

    const { data: challenge, error: challengeError } = await auth.client.functions.invoke("email-mfa-start");
    if (challengeError || !challenge?.challengeId) {
      await auth.client.auth.signOut();
      button.disabled = false;
      button.innerHTML = "Sign in <span aria-hidden=\"true\">↗</span>";
      message.textContent = challengeError?.context?.error || "We could not send a sign-in code. Please try again.";
      return;
    }
    sessionStorage.setItem("cybershield_mfa_challenge_id", challenge.challengeId);
    sessionStorage.setItem("cybershield_mfa_next", next);
    window.location.href = "mfa.html";
  });
});
