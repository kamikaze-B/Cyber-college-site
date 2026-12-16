document.addEventListener("DOMContentLoaded", async () => {
  if (typeof window.requireAuth !== "function") return;
  const user = await window.requireAuth();
  if (!user) return;
  const client = window.cyberShieldAuth?.client;
  if (!client) return;
  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };
  setText("#profile-name", user.user_metadata?.full_name || "Not provided");
  setText("#profile-email", user.email || "Not provided");
  setText("#profile-date", user.created_at ? new Date(user.created_at).toLocaleDateString() : "Not provided");
  setText("#profile-status", user.email_confirmed_at ? "Verified" : "Not verified");

  const adminLink = document.querySelector("#admin-applications-link");
  if (adminLink) {
    try {
      const { data, error } = await client.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").limit(1).maybeSingle();
      if (!error && data?.role === "admin") adminLink.hidden = false;
    } catch { adminLink.hidden = true; }
  }

  const status = document.querySelector("#mfa-status");
  const enrollButton = document.querySelector("#mfa-enroll");
  const setup = document.querySelector("#mfa-setup");
  const securityMessage = document.querySelector("#security-message");
  let pendingFactorId = "";
  try {
    const { data, error } = await client.auth.mfa.listFactors();
    if (error) throw error;
    const active = (data?.totp || []).some((factor) => factor.status === "verified");
    if (status) status.textContent = active ? "An authenticator app is enabled on this account." : "An authenticator app is not enabled.";
    if (enrollButton) enrollButton.hidden = active;
  } catch {
    if (status) status.textContent = "Could not load two-factor authentication status.";
    if (enrollButton) enrollButton.disabled = true;
  }

  enrollButton?.addEventListener("click", async () => {
    if (!setup || !securityMessage) return;
    enrollButton.disabled = true;
    securityMessage.textContent = "";
    try {
      const { data, error } = await client.auth.mfa.enroll({ factorType: "totp", friendlyName: "Engineering College account" });
      if (error) throw error;
      pendingFactorId = data.id;
      const qr = document.querySelector("#mfa-qr");
      if (qr && data.totp?.qr_code) qr.src = data.totp.qr_code;
      const secret = document.querySelector("#mfa-secret");
      if (secret && data.totp?.secret) { secret.textContent = "Manual setup key: " + data.totp.secret; secret.hidden = false; }
      setup.hidden = false;
    } catch {
      securityMessage.textContent = "Could not start setup. Please try again.";
      enrollButton.disabled = false;
    }
  });

  document.querySelector("#mfa-confirm")?.addEventListener("click", async (event) => {
    const confirmButton = event.currentTarget;
    const code = document.querySelector("#mfa-enroll-code")?.value.trim();
    if (!pendingFactorId || !code || !securityMessage) {
      if (securityMessage) securityMessage.textContent = "Enter the current six-digit authenticator code.";
      return;
    }
    confirmButton.disabled = true;
    try {
      const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({ factorId: pendingFactorId });
      if (challengeError) throw challengeError;
      const { error } = await client.auth.mfa.verify({ factorId: pendingFactorId, challengeId: challenge.id, code });
      if (error) throw error;
      if (setup) setup.hidden = true;
      if (enrollButton) enrollButton.hidden = true;
      if (status) status.textContent = "Two-factor authentication is enabled.";
      securityMessage.className = "form-message success";
      securityMessage.textContent = "Authenticator verified and enabled.";
    } catch {
      securityMessage.textContent = "That code was not accepted. Check the authenticator app and try again.";
    } finally { confirmButton.disabled = false; }
  });

  const handleSignOut = (button, scope, promptUser) => {
    if (!button) return;
    button.addEventListener("click", async () => {
      if (promptUser && !window.confirm(promptUser)) return;
      button.disabled = true;
      try {
        const { error } = await client.auth.signOut({ scope });
        if (error) throw error;
        if (scope === "local" || scope === "global") window.location.href = "index.html";
        else if (securityMessage) securityMessage.textContent = "Other sessions have been signed out.";
      } catch {
        button.disabled = false;
        if (securityMessage) securityMessage.textContent = "Could not update sessions. Check your connection and try again.";
      }
    });
  };
  handleSignOut(document.querySelector("#sign-out"), "local");
  handleSignOut(document.querySelector("#sign-out-others"), "others", "Sign out all other active sessions?");
  handleSignOut(document.querySelector("#sign-out-all"), "global", "Sign out this account on every device?");
});
