import { createClient } from "npm:@supabase/supabase-js@2";
import { getSessionId, hashOtp } from "../_shared/otp.ts";

const origin = Deno.env.get("ALLOWED_ORIGIN") ?? "*";
const corsHeaders = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function keyFromEnv(name: string, jsonName: string): string | null {
  const direct = Deno.env.get(name);
  if (direct) return direct;
  try { return JSON.parse(Deno.env.get(jsonName) ?? "{}").default ?? null; } catch { return null; }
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

  let body: { challengeId?: string; code?: string };
  try { body = await request.json(); } catch { return json({ error: "invalid_request" }, 400); }
  if (!/^[0-9a-f-]{36}$/i.test(body.challengeId ?? "") || !/^\d{6}$/.test(body.code ?? "")) return json({ error: "invalid_code" }, 400);

  const userClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
  const sessionId = getSessionId(accessToken);
  if (userError || !userData.user || !sessionId) return json({ error: "unauthorized" }, 401);
  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const result = await admin.rpc("consume_email_mfa_challenge", { p_user_id: userData.user.id, p_session_id: sessionId, p_challenge_id: body.challengeId, p_otp_hash: await hashOtp(body.code!, otpSecret) });
  if (result.error) return json({ error: "verification_unavailable" }, 503);
  const status = result.data;
  const eventType = status === "verified" ? "mfa.challenge_verified" : status === "locked" ? "mfa.challenge_locked" : `mfa.challenge_${status}`;
  await admin.rpc("write_security_audit_event", {
    p_actor_user_id: userData.user.id,
    p_event_type: eventType,
    p_metadata: { channel: "email" },
  });
  if (status === "locked") {
    await admin.rpc("create_security_notification", {
      p_user_id: userData.user.id,
      p_notification_type: "mfa.challenge_locked",
      p_title: "Sign-in verification locked",
      p_body: "An email sign-in code reached its maximum number of attempts. Request a new code if this was you.",
    });
  }
  if (status === "verified") return json({ verified: true });
  if (status === "expired") return json({ error: "expired_code" }, 400);
  if (status === "reused") return json({ error: "code_already_used" }, 400);
  if (status === "locked") return json({ error: "too_many_attempts" }, 429);
  return json({ error: "invalid_code" }, 400);
});
