document.addEventListener("DOMContentLoaded", async () => {
  const form = document.querySelector("#mfa-form");
  const message = document.querySelector("#mfa-message");
  const codeInput = document.querySelector("#mfa-code");
  const button = form?.querySelector('button[type="submit"]');
  const client = window.cyberShieldAuth?.client;
  if (!form || !message || !codeInput || !button || !client) return;
  let factorId = "";
  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data?.user?.email_confirmed_at) throw error || new Error("No confirmed user");
    const { data: factors, error: factorsError } = await client.auth.mfa.listFactors();
    if (factorsError) throw factorsError;
    factorId = (factors?.totp || []).find((factor) => factor.status === "verified")?.id || "";
    if (!factorId) {
      message.textContent = "No verified authenticator is available. Sign in again or contact the administrator.";
      button.disabled = true;
    }
  } catch {
    message.textContent = "Your session could not be verified. Please sign in again.";
    button.disabled = true;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!factorId) return;
    button.disabled = true;
    message.textContent = "";
    try {
      const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error } = await client.auth.mfa.verify({ factorId, challengeId: challenge.id, code: codeInput.value.trim() });
      if (error) throw error;
      const requested = new URLSearchParams(window.location.search).get("next") || "profile.html";
      const safeNext = /^[a-zA-Z0-9_-]+\.html(?:\?[a-zA-Z0-9_=&%-]*)?$/.test(requested) ? requested : "profile.html";
      window.location.replace(safeNext);
    } catch {
      message.textContent = "The code was not accepted. Check your authenticator and try again.";
      codeInput.value = "";
      button.disabled = false;
    }
  });

  document.querySelector("#mfa-signout")?.addEventListener("click", async (event) => {
    const signout = event.currentTarget;
    signout.disabled = true;
    try { await client.auth.signOut({ scope: "local" }); } finally { window.location.replace("login.html"); }
  });
});
