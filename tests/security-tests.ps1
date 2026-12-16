$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$failures = [System.Collections.Generic.List[string]]::new()

function Assert-Contains([string]$name, [string]$text, [string]$pattern) {
  if ($text -notmatch [regex]::Escape($pattern)) { $failures.Add($name) }
}

function Assert-NotContains([string]$name, [string]$text, [string]$pattern) {
  if ($text -match $pattern) { $failures.Add($name) }
}

$headers = Get-Content -Raw (Join-Path $root '_headers')
foreach ($header in @(
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: DENY',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy:',
  'Strict-Transport-Security:',
  'Content-Security-Policy:',
  'Cache-Control: no-store'
)) { Assert-Contains "security header: $header" $headers $header }

$csp = ($headers -split 'Content-Security-Policy: ', 2)[1]
foreach ($directive in @('default-src', 'base-uri', 'object-src', 'frame-ancestors', 'form-action', 'script-src', 'connect-src', 'frame-src')) {
  Assert-Contains "CSP directive: $directive" $csp "$directive "
}

$config = Get-Content -Raw (Join-Path $root 'supabase-config.js')
Assert-NotContains 'browser config contains a service-role key' $config '(?i)service[_-]?role\s*[:=]'
Assert-NotContains 'browser config contains an SMTP secret' $config '(?i)(smtp|resend|otp[_-]?hash|secret[_-]?key)\s*[:=]'

Get-ChildItem -Path $root -Filter '*.html' -File | ForEach-Object {
  $html = Get-Content -Raw $_.FullName
  Assert-NotContains "inline event handler in $($_.Name)" $html '(?is)\son[a-z]+\s*='
}

$auth = Get-Content -Raw (Join-Path $root 'auth.js')
$mfaMigration = Get-Content -Raw (Join-Path $root 'supabase/migrations/202612140001_email_mfa.sql')
$securityMigration = Get-Content -Raw (Join-Path $root 'supabase/migrations/202612150001_security_controls.sql')
$profilesMigration = Get-Content -Raw (Join-Path $root 'supabase/migrations/202612150002_profiles.sql')
$mfaStart = Get-Content -Raw (Join-Path $root 'supabase/functions/email-mfa-start/index.ts')
$mfaVerify = Get-Content -Raw (Join-Path $root 'supabase/functions/email-mfa-verify/index.ts')
$loginSource = Get-Content -Raw (Join-Path $root 'login.js')
$registerSource = Get-Content -Raw (Join-Path $root 'register.js')
$resetSource = Get-Content -Raw (Join-Path $root 'reset.js')
$verifySource = Get-Content -Raw (Join-Path $root 'verify.js')
$mfaClientSource = Get-Content -Raw (Join-Path $root 'mfa.js')
$siteSource = Get-Content -Raw (Join-Path $root 'script.js')
$contactConfig = Get-Content -Raw (Join-Path $root 'contact-config.js')
Assert-Contains 'safe redirect validation' $auth 'getSafeNextPath'
Assert-Contains 'MFA access check' $auth 'email_mfa_access'
Assert-Contains 'session idle timeout' $auth 'SESSION_IDLE_TIMEOUT_MS'
Assert-Contains 'email normalization' $auth 'normalizeEmail'
Assert-Contains 'email validation' $auth 'isValidEmail'
Assert-Contains 'display name validation' $auth 'isValidDisplayName'
Assert-Contains 'MFA cooldown' $mfaMigration 'otp_cooldown'
Assert-Contains 'MFA hourly rate limit' $mfaMigration 'otp_rate_limited'
Assert-Contains 'MFA table RLS' $mfaMigration 'enable row level security'
Assert-Contains 'MFA access policy' $mfaMigration 'users can read their current email mfa access'
Assert-Contains 'RBAC role table' $securityMigration 'create table if not exists public.user_roles'
Assert-Contains 'RBAC helper' $securityMigration 'public.has_role(required_role text)'
Assert-Contains 'audit log table' $securityMigration 'public.security_audit_log'
Assert-Contains 'audit log service-only write' $securityMigration 'to service_role'
Assert-Contains 'security notifications table' $securityMigration 'public.security_notifications'
Assert-Contains 'notification RLS' $securityMigration 'users can read their own security notifications after MFA'
Assert-Contains 'MFA issue audit event' $mfaStart 'mfa.challenge_issued'
Assert-Contains 'MFA verify audit event' $mfaVerify 'write_security_audit_event'
Assert-Contains 'MFA lock notification' $mfaVerify 'create_security_notification'
Assert-NotContains 'MFA source logs OTP' ($mfaStart + $mfaVerify) 'console\.log\([^)]*otp'
Assert-Contains 'password login preserved' $loginSource 'signInWithPassword'
Assert-Contains 'email MFA start preserved' $loginSource 'email-mfa-start'
Assert-Contains 'password registration validation preserved' $registerSource 'validatePassword'
Assert-Contains 'password recovery preserved' $resetSource 'resetPasswordForEmail'
Assert-Contains 'email OTP verification preserved' $verifySource 'verifyOtp'
Assert-Contains 'email MFA verification preserved' $mfaClientSource 'email-mfa-verify'
Assert-Contains 'applications RLS requires MFA' $securityMigration 'Admins can read applications'
Assert-Contains 'profiles table' $profilesMigration 'public.profiles'
Assert-Contains 'profiles RLS' $profilesMigration 'enable row level security'
Assert-Contains 'profiles own-row policy' $profilesMigration 'users can read their own profile'
Assert-Contains 'server-owned profile progress' $profilesMigration 'revoke all on public.profiles from authenticated'
Assert-Contains 'inquiry sends full name' $siteSource 'full_name: fullName'
Assert-Contains 'inquiry sends phone' $siteSource 'phone: phoneValue'
Assert-Contains 'inquiry requires server response' $siteSource 'if (!data?.ok)'
Assert-Contains 'WhatsApp uses encoded message' $siteSource 'encodeURIComponent(messageText)'
Assert-Contains 'WhatsApp number is public configuration' $contactConfig 'consultationWhatsApp'
Assert-NotContains 'inquiry stores personal data locally' $siteSource 'cyber-security-applications'
Assert-NotContains 'inquiry logs personal data' $siteSource 'console\.log'
Assert-Contains 'Turnstile loader timeout' $auth 'turnstile_timeout'
Assert-Contains 'direct sign-in captcha token' $loginSource 'options: { captchaToken: captchaToken || undefined }'
Assert-Contains 'sign-in request timeout' $loginSource 'auth.withTimeout'
Assert-Contains 'registration request timeout' $registerSource 'auth.withTimeout'
Assert-Contains 'auth tabs on login' (Get-Content -Raw (Join-Path $root 'login.html')) 'auth-tabs'
Assert-Contains 'auth tabs on registration' (Get-Content -Raw (Join-Path $root 'register.html')) 'auth-tabs'

if ($failures.Count -gt 0) {
  $failures | ForEach-Object { "FAIL: $_" }
  exit 1
}

Write-Output 'PASS: security static checks'
