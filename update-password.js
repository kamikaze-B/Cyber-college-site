document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#update-form");
  const message = document.querySelector("#form-message");
  const passwordInput = document.querySelector("#password");
  const button = form?.querySelector('button[type="submit"]');
  if (!form || !message || !passwordInput || !button) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.className = "form-message";
    const passwordResult = window.passwordScore(passwordInput.value);
    if (passwordInput.value.length < 12 || passwordResult.level === "weak") {
      message.textContent = "Use a strong password with at least 12 characters.";
      return;
    }
    const client = window.cyberShieldAuth?.client;
    if (!client) {
      message.textContent = "Password recovery is temporarily unavailable.";
      return;
    }
    button.disabled = true;
    try {
      const { error } = await window.cyberShieldAuth.withTimeout(client.auth.updateUser({ password: passwordInput.value }));
      if (error) throw error;
      message.className = "form-message success";
      message.textContent = "Password updated. Redirecting to sign in…";
      window.setTimeout(() => { window.location.href = "login.html"; }, 700);
    } catch {
      message.textContent = "We could not update the password. Request a new recovery link and try again.";
    } finally {
      button.disabled = false;
    }
  });
});
