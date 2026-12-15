// Self-service registration is intentionally disabled by docs/SRS.md.
// Student and teacher accounts are provisioned by an authorized administrator.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#register-form");
  const message = document.querySelector("#form-message");
  if (form) form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (message) message.textContent = "Account creation is managed by the college administrator.";
  });
});
