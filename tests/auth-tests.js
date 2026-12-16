(async () => {
  const results = document.querySelector("#results");
  const tests = [];
  const assert = (name, condition) => tests.push({ name, passed: Boolean(condition) });

  assert("rejects a short password", !validatePassword("Aa1!short"));
  assert("rejects a password without uppercase", !validatePassword("a long password 123!"));
  assert("rejects a password without lowercase", !validatePassword("A LONG PASSWORD 123!"));
  assert("rejects a password without a number", !validatePassword("A long password!"));
  assert("rejects a password without a special character", !validatePassword("A long password 123"));
  assert("accepts a password meeting the policy", validatePassword("A secure phrase 123!"));

  const registerHtml = await fetch("../register.html").then((response) => response.text());
  const registerDocument = new DOMParser().parseFromString(registerHtml, "text/html");
  ["register-form", "full-name", "email", "password", "confirm-password", "password-meter", "turnstile-register"].forEach((id) => {
    assert(`registration markup contains #${id}`, Boolean(registerDocument.querySelector(`#${id}`)));
  });
  assert("registration invokes validatePassword", registerHtml.includes("password-validation.js"));
  assert("registration includes a public Turnstile site key hook", registerHtml.includes("turnstile-register"));

  const [resetHtml, resetSource, registerSource, verifyHtml, verifySource, loginSource] = await Promise.all([
    fetch("../reset.html").then((response) => response.text()),
    fetch("../reset.js").then((response) => response.text()),
    fetch("../register.js").then((response) => response.text()),
    fetch("../verify.html").then((response) => response.text()),
    fetch("../verify.js").then((response) => response.text()),
    fetch("../login.js").then((response) => response.text())
  ]);
  assert("password reset markup contains a Turnstile hook", resetHtml.includes("turnstile-reset"));
  assert("password reset passes captchaToken", resetSource.includes("captchaToken"));
  assert("registration passes captchaToken directly to signUp", registerSource.includes("captchaToken: captchaToken || undefined"));
  assert("auth errors have a CAPTCHA diagnostic", (await fetch("../auth.js").then((response) => response.text())).includes("captcha_failed"));
  assert("email verification has a Turnstile hook", verifyHtml.includes("turnstile-verify"));
  assert("resend uses signup confirmation, not passwordless login", verifySource.includes('auth.resend({') && verifySource.includes('type: "signup"') && !verifySource.includes("signInWithOtp"));
  assert("resend passes captchaToken", verifySource.includes("captchaToken: captchaToken || undefined"));
  assert("login checks both user and session", loginSource.includes("!data?.user || !data?.session"));
  assert("login separates password and MFA failures", loginSource.includes('"password", error') && loginSource.includes('flowError("mfa_start_failed", "mfa"'));
  assert("login does not grant access before MFA", loginSource.includes('auth.client?.auth.signOut()') && loginSource.includes('No access was granted'));

  tests.forEach(({ name, passed }) => {
    const item = document.createElement("li");
    item.textContent = `${passed ? "PASS" : "FAIL"}: ${name}`;
    item.dataset.status = passed ? "pass" : "fail";
    results.appendChild(item);
  });
  document.title = tests.every(({ passed }) => passed) ? "PASS - Auth tests" : "FAIL - Auth tests";
})();
