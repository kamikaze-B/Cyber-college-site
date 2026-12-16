document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#register-form");
  const message = document.querySelector("#form-message");
  const password = document.querySelector("#password");
  const meter = document.querySelector("#password-meter");
  const copy = document.querySelector("#password-copy");
  const turnstile = document.querySelector("#turnstile-register");
  const auth = window.cyberShieldAuth;
  const config = window.CYBERSHIELD_SUPABASE || {};
  let captchaToken = "";
  if (!form || !message || !password || !meter || !copy || !auth) return;

  auth.mountTurnstile(turnstile, (token) => { captchaToken = token; if (!token && turnstile?.dataset.turnstileError) message.textContent = auth.getTurnstileError(turnstile); }).then((ready) => {
    if (config.turnstileSiteKey && !ready) message.textContent = auth.getTurnstileError(turnstile);
  });
  const update = () => {
    const result = window.passwordScore(password.value);
    meter.dataset.level = result.level;
    copy.textContent = `${result.level[0].toUpperCase()}${result.level.slice(1)}: ${result.recommendations.join(" ")}`;
  };
  password.addEventListener("input", update);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.className = "form-message";
    message.textContent = "";
    if (!validatePassword(password.value)) {
      message.textContent = "Password must contain at least 12 characters, uppercase and lowercase letters, a number and a special character.";
      return;
    }
    const name = document.querySelector("#full-name").value.trim();
    const email = auth.normalizeEmail(document.querySelector("#email").value);
    const confirm = document.querySelector("#confirm-password").value;
    const result = window.passwordScore(password.value);
    if (!auth.configured) { message.textContent = "Supabase is not configured yet."; return; }
    if (!auth.isValidDisplayName(name)) { message.textContent = "Enter a name between 1 and 120 characters."; return; }
    if (!auth.isValidEmail(email)) { message.textContent = "Enter a valid email address."; return; }
    if (result.level === "weak" || password.value.length < 12) { message.textContent = "Choose a stronger password with at least 12 characters."; return; }
    if (password.value !== confirm) { message.textContent = "Passwords do not match."; return; }
    captchaToken = captchaToken || auth.getTurnstileToken(turnstile);
    if (config.turnstileSiteKey && !captchaToken) { auth.retryTurnstile(turnstile); message.textContent = turnstile?.dataset.turnstileError ? auth.getTurnstileError(turnstile) : "Complete the security check before creating an account."; return; }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Creating account…";
    try {
      const { error } = await auth.withTimeout(auth.client.auth.signUp({
        email,
        password: password.value,
        options: {
          data: { full_name: name },
          emailRedirectTo: auth.getPageUrl("verify.html"),
          captchaToken: captchaToken || undefined
        }
      }));
      if (error) throw error;
      message.className = "form-message success";
      message.textContent = "Check your email for the six-digit verification code.";
      sessionStorage.setItem("cybershield_pending_email", email);
      window.setTimeout(() => { window.location.href = "verify.html"; }, 700);
    } catch (error) {
      message.textContent = auth.describeAuthError(error, "We could not create the account. Check the details and try again.");
    } finally {
      button.disabled = false;
      button.innerHTML = "Create account <span aria-hidden=\"true\">↗</span>";
      auth.resetTurnstile(turnstile);
      captchaToken = "";
    }
  });
  update();
});
