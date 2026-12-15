# Cyber Security — Engineering College Light Academy

Static Cyber Security — Engineering College Light Academy website with public cybersecurity education content and Supabase Auth preparation.

## Local setup

Serve this folder from a local web server (for example, VS Code Live Server). Opening HTML files directly can prevent authentication redirects and browser modules from behaving as expected.

1. Create a Supabase project.
2. In **Authentication → Providers**, enable Email provider and email/password sign-in.
3. Copy the project URL and public anon key into `supabase-config.js`. The anon key is designed for browser use; never put a service-role key or SMTP credentials in this repository.
4. Set the Site URL and redirect URLs to the deployed origin plus `/verify.html`, `/update-password.html`, and `/profile.html` as needed.
5. Configure a custom SMTP provider in Supabase Auth settings. Without SMTP, email delivery may be limited to Supabase's development email service.
6. Configure the Supabase email confirmation template to display the six-digit `{{ .Token }}` value. The verification page uses Supabase's `verifyOtp` flow; Supabase generates, expires, rate-limits, and consumes the code.
7. Configure Cloudflare Turnstile in Supabase Auth CAPTCHA settings with the same public site key from `supabase-config.js`. The login and registration forms render the widget and pass its short-lived token as `captchaToken`; the Turnstile secret key must stay in Supabase/Cloudflare server configuration and must never be added to this repository. A site key that is invalid for the current hostname will produce a Cloudflare widget error and block the auth request.
8. Apply `supabase/migrations/202612140001_email_mfa.sql` to the project. Deploy both Edge Functions from `supabase/functions/`.

## Test the flow

- Register with a real email address and a new password of at least 12 characters.
- Confirm that weak/common/repeated passwords are rejected before submission.
- Use the six-digit code from the email once, then confirm that an incorrect or expired code is rejected.
- Sign out and sign back in with the same email/password without repeating registration verification.
- Open `profile.html` while signed out and confirm it redirects to `login.html`.
- Open `profile.html` with Supabase unavailable and confirm it also redirects to `login.html` (protected pages fail closed).
- Test password recovery from `reset.html` and set a new strong password through `update-password.html`.
- Test the responsive navigation, expandable Security cards, and local password checker. Use fictional passwords in the public checker.
- Serve the folder with `python -m http.server 8000`, open `tests/auth-tests.html`, and confirm every test is marked `PASS`.
- Open `tests/mfa-tests.html` and confirm the successful, wrong, expired, and reused-code tests are marked `PASS`. For the real integration, use a test account and verify that profile access is denied before `/mfa.html`, then allowed only after the code is accepted.

## Deployment through GitHub and Cloudflare

Commit the site without secrets and push it to GitHub. Create a Cloudflare Pages project connected to the repository, set the build output directory to `Cyber-college-site` (or the repository root if this folder is the root), and use no build command for this static site. Add the final HTTPS Pages/custom-domain URL to Supabase's allowed redirect URLs. Re-test email links after every domain change.

## Security notes

Passwords are handled only by Supabase Auth and are never written to localStorage, sessionStorage, logs, or custom profile fields. The public checker analyzes input in the browser only. The profile page uses the Supabase session and user object; frontend redirects improve UX, while Supabase remains responsible for authentication and authorization. No email delivery or external configuration is claimed until the owner tests it with their own Supabase and SMTP settings.
## Security

The project focuses on secure user authentication
and personal data protection.

### Security requirements

- Strong password policy.
- Two-factor authentication.
- Protection against automated login attempts.
- Secure password recovery.
- Protection of sensitive configuration files.

### Security technologies

- Supabase Authentication
- Cloudflare Turnstile
- Git version control

## Authentication scope and MFA note

The six-digit code on `verify.html` is Supabase email **address confirmation** after registration. The password-login flow now uses a separate server-controlled email challenge at `mfa.html`. It generates a code in `email-mfa-start`, stores only an HMAC hash, expires after five minutes, allows five attempts, limits sends to five per hour per session and ten per hour per account with a 30-second cooldown, and consumes the code atomically in `email-mfa-verify`. The browser stores only a challenge ID in `sessionStorage`, never the OTP. Protected tables must include `public.has_email_mfa_access()` in their RLS policies; a frontend redirect alone is not authorization.

This custom email challenge is an application-level second step, not Supabase's native AAL2 MFA factor. Supabase's native MFA currently supports TOTP and phone factors. If formal AAL2 enforcement is required, add the native TOTP flow and require `aal2` in the protected-data policies.

### Edge Function and email setup

For a Dashboard-only deployment, follow [docs/email-mfa-dashboard-deploy.md](docs/email-mfa-dashboard-deploy.md).

1. In Supabase SQL Editor, apply `supabase/migrations/202612140001_email_mfa.sql`, then `202612160001_email_mfa_account_rate_limit.sql` (after the security/profile migrations or as the latest migration).
2. For login MFA, configure a Gmail API OAuth sender as described in [docs/email-mfa-dashboard-deploy.md](docs/email-mfa-dashboard-deploy.md). Registration email delivery remains on the existing Supabase Auth SMTP configuration.
3. In Supabase **Edge Functions → Secrets**, set `RESEND_API_KEY`, `MFA_EMAIL_FROM`, `OTP_HASH_SECRET` (a long random value), and `ALLOWED_ORIGIN` (the exact origin, without a path). For the current local server use `http://127.0.0.1:5500`; use the exact HTTPS origin for production. Supabase provides the project URL and server key to Edge Functions; never copy the server key into browser files.
4. From `Cyber-college-site`, link the existing project and deploy both functions:
   `supabase link --project-ref duaxxiwqdwqpdbnwstgu`
   `supabase functions deploy email-mfa-start`
   `supabase functions deploy email-mfa-verify`
   Do not use `--no-verify-jwt`; both functions require the user's `Authorization` JWT. Confirm both functions appear under **Edge Functions** and have status **Deployed**.
5. Verify the endpoints before testing the browser flow. An unauthenticated request should return `401`/`503`, not `404`; a browser request from the configured origin must include `Access-Control-Allow-Origin` for that origin. Check **Edge Functions → Logs** for invocation status without recording OTPs or tokens.
6. Enable the Email provider, confirm the site URL/redirect URLs, and configure Turnstile CAPTCHA in Supabase Auth. The existing Turnstile public key must be valid for the deployed hostname; replace it in `supabase-config.js` if Cloudflare reports error `110200`.
7. Add `public.has_email_mfa_access()` to RLS policies for every private table. Without that policy, an authenticated AAL1 session could still query data directly even if the UI shows the MFA screen.

### Release parity check

Before publishing, verify that the deployed static assets include the latest authentication fixes. In particular, `register.js`, `reset.js`, `verify.js`, and `auth.js` must be from the same revision as the local checkout. `signUp`, `resetPasswordForEmail`, and verification-code resend must pass the short-lived Turnstile `captchaToken`; otherwise Supabase Auth rejects the request when CAPTCHA is enabled. Compare the deployed asset contents or deployment source revision with `git rev-parse HEAD` after every publish.

## Auth and Turnstile deployment checklist

- In Cloudflare Turnstile, the public Site Key must be registered for every exact hostname used for testing and production. Add `localhost` and `127.0.0.1` for local testing, plus the final Pages/custom-domain hostname. Do not put the Turnstile Secret Key in this repository.
- In Supabase Authentication → Bot and Abuse Protection, enable Cloudflare Turnstile and set the matching Site Key and Secret Key. The auth pages pass a fresh `captchaToken` directly to `signInWithPassword`, `signUp`, `resetPasswordForEmail`, and signup-code resend.
- Keep the response headers in `_headers`; the CSP intentionally allows `https://challenges.cloudflare.com`, the Supabase project origin, and the Supabase JS CDN. If the deployment uses a different host or proxy, preserve these directives when copying the policy.
- Set Supabase Authentication → Password minimum length to **12** and keep email confirmation enabled. Apply the migrations in timestamp order, including `202612150002_profiles.sql`, only after reviewing them.
- Add the exact HTTPS URLs for `verify.html`, `update-password.html`, `profile.html`, and `mfa.html` to Supabase Auth redirect allowlists. No Supabase migration, secret update, or external deployment is performed by the local code changes.

## Integration branch security note

The Kamila design is merged with the existing email OTP/MFA implementation. The native TOTP-only login flow from the design branch is not used for sign-in, so `email-mfa-start`, `email-mfa-verify`, RLS/RBAC, session timeout, audit logging, and recovery remain active. Do not apply Supabase migrations or deploy Edge Functions until the integration branch has been reviewed and approved.
