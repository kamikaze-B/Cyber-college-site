# Email MFA deployment through Supabase Dashboard

The login MFA is a separate server-side email challenge. It is not the email-confirmation OTP from Supabase Auth.

## Why the existing Gmail SMTP is not reused by the Edge Function

The Gmail SMTP settings configured for Supabase Auth are used by the Auth service for confirmation, recovery, and Auth OTP messages. They are not exposed as a send-mail API to application Edge Functions.

The MFA function now uses the Gmail API over HTTPS (`fetch`). It refreshes a server-held OAuth 2.0 token and calls `users.messages.send`, so it does not depend on Resend's `onboarding@resend.dev` sender restriction. Gmail SMTP could also be used only by implementing a separate SMTP/OAuth client; the existing Supabase Auth SMTP setting is not exposed to application Edge Functions.

## Apply the database migrations

In **SQL Editor**, run the files in this order:

1. `supabase/migrations/202612100001_applications.sql`
2. `supabase/migrations/202612140001_email_mfa.sql`
3. `supabase/migrations/202612150001_security_controls.sql`
4. `supabase/migrations/202612150002_profiles.sql`
5. `supabase/migrations/202612160001_email_mfa_account_rate_limit.sql`

The last migration replaces only the service-role-only OTP issue function. It adds an account-wide limit of ten issuance attempts per hour while retaining five per session, a thirty-second cooldown, a five-minute expiry, five verification attempts, and atomic one-time consumption.

## Configure server secrets

Open **Project → Edge Functions → Secrets**. Add these names without committing their values:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`
- `GMAIL_MFA_FROM` — the authorized Gmail mailbox used as the sender.
- `OTP_HASH_SECRET`
- `ALLOWED_ORIGIN` — `http://127.0.0.1:5500` for the current local test, or the exact production origin without a path.

Supabase supplies the function runtime values `SUPABASE_URL`, `SUPABASE_ANON_KEY`/publishable key, and `SUPABASE_SERVICE_ROLE_KEY`/secret key. Never copy a secret key into frontend files.

The Google OAuth client must have the Gmail API enabled and the `https://www.googleapis.com/auth/gmail.send` scope. Obtain `GOOGLE_REFRESH_TOKEN` with offline OAuth consent for the sender mailbox. The refresh token is the only long-lived Google credential stored in Supabase Secrets.

## Deploy `email-mfa-start`

1. Open **Edge Functions**.
2. Select **Deploy a new function → Via Editor**.
3. Name it exactly `email-mfa-start`.
4. Deploy the contents of `supabase/functions/email-mfa-start/index.ts`.
5. Add the shared file `supabase/functions/_shared/otp.ts` in the function source tree so the relative import remains `../_shared/otp.ts`.
6. Deploy the function.
7. In the function settings, leave JWT verification enabled. Do not use a public/no-JWT deployment.

## Deploy `email-mfa-verify`

Repeat the same steps with the exact name `email-mfa-verify`, using `supabase/functions/email-mfa-verify/index.ts` and the same `_shared/otp.ts` file. Keep JWT verification enabled.

If the Dashboard editor does not provide a multi-file source tree, copy the three helper implementations from `_shared/otp.ts` into each function before deploying and remove the relative import. Do not replace the HMAC implementation with a client-side check.

## Verify before browser testing

1. In each function page, use **Test** with `POST` and an invalid/missing Authorization header. Expected result: `401` or `503`, never `404`.
2. Confirm the response for a request from `http://127.0.0.1:5500` includes `Access-Control-Allow-Origin` for that exact origin.
3. Open **Edge Functions → Logs** and confirm an invocation reaches the function. Do not record the OTP, Authorization header, email address, or secret values in logs.
4. Apply the migrations before testing a real account; otherwise the RPC calls return an unavailable/challenge error.

Only after both functions return non-404 responses should the browser flow be tested:

`password → email-mfa-start → six-digit email code → email-mfa-verify → RLS-protected profile`.

## Google Cloud OAuth setup

1. Open Google Cloud Console and create/select a project for the MFA sender mailbox.
2. Enable **Gmail API** under **APIs & Services → Library**.
3. Configure **OAuth consent screen**. Add the sender Gmail account as a test user while the application is in testing mode.
4. Create an **OAuth client ID** under **APIs & Services → Credentials**.
5. Complete one offline authorization for the sender mailbox with the `gmail.send` scope and save the returned refresh token as `GOOGLE_REFRESH_TOKEN`.
6. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, and `GMAIL_MFA_FROM` in Supabase Edge Function Secrets.

Google's testing-mode refresh tokens can expire after seven days for some scopes. For a continuously running service, publish/verify the OAuth consent configuration as required by Google or plan a controlled re-authorization before expiry. Gmail also retains its own sending quotas and anti-abuse checks; no implementation can guarantee delivery to every address.

