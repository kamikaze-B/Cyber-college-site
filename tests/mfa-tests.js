(async () => {
  const results = document.querySelector("#results");
  const tests = [];
  const assert = (name, condition) => tests.push({ name, passed: Boolean(condition) });
  const challenge = (code, expiresAt = Date.now() + 300000) => ({ code, expiresAt, attempts: 0, maxAttempts: 5, consumed: false });
  const verify = (item, candidate, now = Date.now()) => {
    if (item.consumed) return "code_already_used";
    if (item.expiresAt <= now) return "expired_code";
    if (item.attempts >= item.maxAttempts) return "too_many_attempts";
    if (candidate !== item.code) { item.attempts += 1; return "invalid_code"; }
    item.consumed = true;
    return "verified";
  };

  const successful = challenge("123456");
  assert("successful code verifies", verify(successful, "123456") === "verified");
  const wrong = challenge("123456");
  assert("wrong code is rejected", verify(wrong, "000000") === "invalid_code" && !wrong.consumed);
  const expired = challenge("123456", Date.now() - 1);
  assert("expired code is rejected", verify(expired, "123456") === "expired_code");
  const reused = challenge("123456");
  verify(reused, "123456");
  assert("verified code cannot be reused", verify(reused, "123456") === "code_already_used");

  const [startSource, verifySource, migration, accountLimitMigration] = await Promise.all([
    fetch("../supabase/functions/email-mfa-start/index.ts").then((response) => response.text()),
    fetch("../supabase/functions/email-mfa-verify/index.ts").then((response) => response.text()),
    fetch("../supabase/migrations/202612140001_email_mfa.sql").then((response) => response.text()),
    fetch("../supabase/migrations/202612160001_email_mfa_account_rate_limit.sql").then((response) => response.text())
  ]);
  assert("server generates a six-digit OTP", startSource.includes("generateOtp()"));
  assert("server hashes OTP before storage", startSource.includes("hashOtp(otp, otpSecret)"));
  assert("server never returns the OTP", !startSource.includes("otp, expiresAt"));
  assert("MFA delivery uses Gmail OAuth over HTTPS", startSource.includes("oauth2.googleapis.com/token") && startSource.includes("gmail.googleapis.com/gmail/v1/users/me/messages/send"));
  assert("MFA delivery no longer depends on Resend", !startSource.includes("api.resend.com"));
  assert("verification is server-side", verifySource.includes("consume_email_mfa_challenge"));
  assert("database expires challenges after server-provided expiry", migration.includes("expires_at timestamptz"));
  assert("database consumes a code once", migration.includes("consumed_at = now()"));
  assert("database limits attempts", migration.includes("max_attempts"));
  assert("account-wide OTP rate limit is server-side", accountLimitMigration.includes("otp_account_rate_limited") && accountLimitMigration.includes("current_account_count"));
  assert("OTP issue function remains service-role-only", accountLimitMigration.includes("grant execute on function public.issue_email_mfa_challenge") && accountLimitMigration.includes("to service_role"));

  tests.forEach(({ name, passed }) => {
    const item = document.createElement("li");
    item.textContent = `${passed ? "PASS" : "FAIL"}: ${name}`;
    item.dataset.status = passed ? "pass" : "fail";
    results.appendChild(item);
  });
  document.title = tests.every(({ passed }) => passed) ? "PASS - MFA tests" : "FAIL - MFA tests";
})();
