import { createClient } from "npm:@supabase/supabase-js@2";
import { generateOtp, getSessionId, hashOtp } from "../_shared/otp.ts";

const origin = Deno.env.get("ALLOWED_ORIGIN") ?? "*";
const corsHeaders = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function keyFromEnv(name: string, jsonName: string): string | null {
  const direct = Deno.env.get(name);
  if (direct) return direct;
  try { return JSON.parse(Deno.env.get(jsonName) ?? "{}").default ?? null; } catch { return null; }
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sendGmailMessage(recipient: string, otp: string): Promise<boolean> {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN");
  const sender = Deno.env.get("GMAIL_MFA_FROM");
  if (!clientId || !clientSecret || !refreshToken || !sender || /[\r\n]/.test(sender) || /[\r\n]/.test(recipient)) return false;

  let tokenResponse: Response;
  try {
    tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });
  } catch {
    return false;
  }
  if (!tokenResponse.ok) return false;
  const tokenPayload = await tokenResponse.json().catch(() => null) as { access_token?: string } | null;
  if (!tokenPayload?.access_token) return false;

  const html = `<p>Your CyberShield sign-in code is <strong>${otp}</strong>.</p><p>It expires in 5 minutes and can be used once.</p>`;
  const mime = [
    `From: ${sender}`,
    `To: ${recipient}`,
    "Subject: Your CyberShield sign-in code",
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "",
    html,
  ].join("\r\n");

  try {
    const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenPayload.access_token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: base64Url(new TextEncoder().encode(mime)) }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const accessToken = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = keyFromEnv("SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEYS");
  const secretKey = keyFromEnv("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEYS");
  const otpSecret = Deno.env.get("OTP_HASH_SECRET");
  if (!accessToken || !url || !publishableKey || !secretKey || !otpSecret) return json({ error: "server_not_configured" }, 503);

  const userClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
  const sessionId = getSessionId(accessToken);
  if (userError || !userData.user || !sessionId || !userData.user.email_confirmed_at || !userData.user.email) return json({ error: "unauthorized" }, 401);

  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const otp = generateOtp();
  const otpHash = await hashOtp(otp, otpSecret);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const { data: challengeId, error: issueError } = await admin.rpc("issue_email_mfa_challenge", { p_user_id: userData.user.id, p_session_id: sessionId, p_otp_hash: otpHash, p_expires_at: expiresAt });
  if (issueError || !challengeId) {
    const limited = issueError?.message?.includes("otp_cooldown")
      || issueError?.message?.includes("otp_rate_limited")
      || issueError?.message?.includes("otp_account_rate_limited");
    return json({ error: limited ? "rate_limited" : "challenge_unavailable" }, limited ? 429 : 503);
  }

  // Audit metadata intentionally excludes the email address, OTP, token, and IP address.
  await admin.rpc("write_security_audit_event", {
    p_actor_user_id: userData.user.id,
    p_event_type: "mfa.challenge_issued",
    p_metadata: { channel: "email" },
  });

  if (!(await sendGmailMessage(userData.user.email, otp))) {
    await admin.rpc("cancel_email_mfa_challenge", { p_challenge_id: challengeId });
    await admin.rpc("write_security_audit_event", {
      p_actor_user_id: userData.user.id,
      p_event_type: "mfa.delivery_failed",
      p_metadata: { channel: "email" },
    });
    return json({ error: "email_unavailable" }, 503);
  }
  return json({ challengeId, expiresAt });
});
