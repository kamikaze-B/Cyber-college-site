const jsonHeaders = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

function allowedOrigin(request: Request): string | null {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  const configured: string[] = [Deno.env.get("SITE_ORIGIN") || "", ...(Deno.env.get("ALLOWED_ORIGINS") || "").split(",")]
    .map((value) => value.trim()).filter((value) => value.length > 0);
  if (Deno.env.get("ENVIRONMENT") === "development") configured.push("http://localhost:8000", "http://127.0.0.1:8000");
  return configured.includes(origin) ? origin : null;
}

function respond(request: Request, status: number, body: Record<string, unknown>) {
  const origin = allowedOrigin(request);
  const headers = new Headers(jsonHeaders);
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function secretKey(): string | undefined {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    return keys.default;
  } catch { return undefined; }
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return respond(request, 204, {});
  if (request.method !== "POST") return respond(request, 405, { error: "method_not_allowed" });
  if (!allowedOrigin(request)) return respond(request, 403, { error: "origin_not_allowed" });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return respond(request, 400, { error: "invalid_json" }); }
  const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const purpose = body.purpose;
  const preferredContact = body.preferred_contact === "" ? null : body.preferred_contact;
  const consentGiven = body.consent_given === true;
  if (typeof body.website === "string" && body.website.length > 0) return respond(request, 200, { ok: true, emailSent: true });
  if (fullName.length < 2 || fullName.length > 160 || phone.replace(/\D/g, "").length < 7 || phone.length > 32 ||
      !["admissions_consultation", "open_day", "trial_lesson"].includes(String(purpose)) ||
      (preferredContact !== null && !["whatsapp", "telegram"].includes(String(preferredContact))) || !consentGiven) {
    return respond(request, 400, { error: "invalid_application" });
  }

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const key = secretKey();
  const recipient = Deno.env.get("CONTACT_EMAIL");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const sender = Deno.env.get("CONTACT_FROM");
  const rateLimitSalt = Deno.env.get("RATE_LIMIT_SALT");
  if (!projectUrl || !key || !rateLimitSalt) {
    return respond(request, 503, { error: "service_not_configured" });
  }
  const backendAuthHeaders = {
    apikey: key,
    ...(key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${key}` })
  };

  const sourceIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const bucketBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${rateLimitSalt}:${sourceIp}`));
  const bucketHash = Array.from(new Uint8Array(bucketBytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const limitResponse = await fetch(`${projectUrl}/rest/v1/rpc/allow_application_submission`, {
    method: "POST",
    headers: {
      ...backendAuthHeaders,
      "Content-Type": "application/json",
      "Content-Profile": "public",
      "Accept-Profile": "public"
    },
    body: JSON.stringify({ p_bucket_hash: bucketHash })
  });
  if (!limitResponse.ok) return respond(request, 503, { error: "rate_limit_unavailable" });
  if (await limitResponse.json() !== true) return respond(request, 429, { error: "rate_limit_exceeded" });

  const insertResponse = await fetch(`${projectUrl}/rest/v1/applications`, {
    method: "POST",
    headers: {
      ...backendAuthHeaders,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({
      full_name: fullName,
      phone,
      purpose,
      preferred_contact: preferredContact,
      consent_given: consentGiven,
      status: "new"
    })
  });
  if (!insertResponse.ok) return respond(request, 502, { error: "application_save_failed" });
  const [application] = await insertResponse.json();
  if (!recipient || !resendKey || !sender) return respond(request, 200, { ok: true, id: application.id, emailSent: false });

  const purposeLabel: Record<string, string> = {
    admissions_consultation: "Admissions consultation",
    open_day: "Open day",
    trial_lesson: "Trial lesson"
  };
  const contactLabel = preferredContact || "Not specified";
  const emailText = [
    "New inquiry — Engineering College Light Academy",
    `Name: ${fullName}`,
    `Phone: ${phone}`,
    `Purpose: ${purposeLabel[String(purpose)]}`,
    `Preferred contact: ${contactLabel}`,
    `Application ID: ${application.id}`
  ].join("\n");

  let emailSent = false;
  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: sender, to: [recipient], subject: "New Cyber Security course inquiry", text: emailText })
    });
    emailSent = emailResponse.ok;
  } catch { emailSent = false; }

  return respond(request, 200, { ok: true, id: application.id, emailSent });
});
