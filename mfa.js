document.addEventListener("DOMContentLoaded", async () => {
  const auth = window.cyberShieldAuth;
  const form = document.querySelector("#mfa-form");
  const code = document.querySelector("#code");
  const message = document.querySelector("#form-message");
  const resend = document.querySelector("#resend");
  const cancel = document.querySelector("#cancel");
  const challengeKey = "cybershield_mfa_challenge_id";
  const nextKey = "cybershield_mfa_next";
  if (!auth || !form || !code || !message || !resend || !cancel) return;
  const next = auth.getSafeNextPath(sessionStorage.getItem(nextKey));

  if (!auth.configured || !sessionStorage.getItem(challengeKey)) {
    window.location.replace("login.html");
    return;
  }
  let userData;
  try { ({ data: userData } = await auth.withTimeout(auth.client.auth.getUser())); } catch { window.location.replace("login.html"); return; }
  if (!userData?.user) { window.location.replace("login.html"); return; }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const { data, error } = await auth.withTimeout(auth.client.functions.invoke("email-mfa-verify", {
        body: { challengeId: sessionStorage.getItem(challengeKey), code: code.value.trim() }
      }));
      if (error || !data?.verified) {
        const functionError = error?.context?.error;
        message.textContent = functionError === "expired_code" ? "This code has expired. Send a new code." : functionError === "code_already_used" ? "This code was already used. Send a new code." : functionError === "too_many_attempts" ? "Too many attempts. Send a new code." : "That code is incorrect.";
        return;
      }
      sessionStorage.removeItem(challengeKey);
      sessionStorage.removeItem(nextKey);
      message.className = "form-message success";
      message.textContent = "Sign-in confirmed. Redirecting…";
      window.setTimeout(() => { window.location.href = next; }, 250);
    } catch (error) { message.textContent = auth.describeAuthError(error, "We could not verify the code. Check your connection and try again."); }
    finally { button.disabled = false; }
  });

  resend.addEventListener("click", async () => {
    resend.disabled = true;
    let data, error;
    try { ({ data, error } = await auth.withTimeout(auth.client.functions.invoke("email-mfa-start"))); } catch (requestError) { error = requestError; }
    if (error || !data?.challengeId) {
      resend.disabled = false;
      message.textContent = error?.context?.error === "rate_limited" ? "Please wait before requesting another code." : "We could not send a new code.";
      return;
    }
    sessionStorage.setItem(challengeKey, data.challengeId);
    let seconds = 30;
    resend.textContent = `Send again in ${seconds}s`;
    const timer = window.setInterval(() => {
      seconds -= 1;
      resend.textContent = seconds ? `Send again in ${seconds}s` : "Send a new code";
      if (!seconds) { window.clearInterval(timer); resend.disabled = false; }
    }, 1000);
    message.textContent = "A new code was sent.";
  });

  cancel.addEventListener("click", async () => {
    await auth.client.auth.signOut();
    sessionStorage.removeItem(challengeKey);
    sessionStorage.removeItem(nextKey);
    window.location.replace("login.html");
  });
});
