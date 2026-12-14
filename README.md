# CyberShield Academy

Static CyberShield Academy website with public cybersecurity education content and Supabase Auth preparation.

## Local setup

Serve this folder from a local web server (for example, VS Code Live Server). Opening HTML files directly can prevent authentication redirects and browser modules from behaving as expected.

1. Create a Supabase project.
2. In **Authentication → Providers**, enable Email provider and email/password sign-in.
3. Copy the project URL and public anon key into `supabase-config.js`. The anon key is designed for browser use; never put a service-role key or SMTP credentials in this repository.
4. Set the Site URL and redirect URLs to the deployed origin plus `/verify.html`, `/update-password.html`, and `/profile.html` as needed.
5. Configure a custom SMTP provider in Supabase Auth settings. Without SMTP, email delivery may be limited to Supabase's development email service.
6. Configure the Supabase email confirmation template to display the six-digit `{{ .Token }}` value. The verification page uses Supabase's `verifyOtp` flow; Supabase generates, expires, rate-limits, and consumes the code.
7. Configure Cloudflare Turnstile in Supabase Auth CAPTCHA settings with the same public site key from `supabase-config.js`. The login and registration forms render the widget and pass its short-lived token as `captchaToken`; the Turnstile secret key must stay in Supabase/Cloudflare server configuration and must never be added to this repository. A site key that is invalid for the current hostname will produce a Cloudflare widget error and block the auth request.

## Test the flow

- Register with a real email address and a new password of at least 15 characters.
- Confirm that weak/common/repeated passwords are rejected before submission.
- Use the six-digit code from the email once, then confirm that an incorrect or expired code is rejected.
- Sign out and sign back in with the same email/password without repeating registration verification.
- Open `profile.html` while signed out and confirm it redirects to `login.html`.
- Open `profile.html` with Supabase unavailable and confirm it also redirects to `login.html` (protected pages fail closed).
- Test password recovery from `reset.html` and set a new strong password through `update-password.html`.
- Test the responsive navigation, expandable Security cards, and local password checker. Use fictional passwords in the public checker.
- Serve the folder with `python -m http.server 8000`, open `tests/auth-tests.html`, and confirm every test is marked `PASS`.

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

The six-digit code on `verify.html` is Supabase email **address confirmation** after registration. It is not a second factor after a successful password login. The current static client architecture does not implement secure email-based post-password MFA: doing so would require a server-controlled challenge, expiry, attempt limit, and trusted delivery path (for example a Supabase Edge Function plus a server-side data store). Do not describe the current email confirmation flow as MFA. Supabase's native MFA factors (such as TOTP) should be enabled and enforced from a trusted application policy before claiming full MFA support.
