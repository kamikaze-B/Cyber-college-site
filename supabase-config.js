// Browser-safe project settings only. Never place Supabase secret/service-role
// keys or the Turnstile secret key in this file.
const localHostnames = ["localhost", "127.0.0.1", "::1"];
const isLocalHost = localHostnames.includes(window.location.hostname);
const testTurnstileMode = isLocalHost && new URLSearchParams(window.location.search).get("turnstile") === "test";

window.CYBERSHIELD_SUPABASE = {
  url: "https://duaxxiwqdwqpdbnwstgu.supabase.co",
  publishableKey: "sb_publishable_MUGA2lgrjr6CMtr4viFxMg_5eRq8TmP",
  environment: testTurnstileMode ? "test" : isLocalHost ? "development" : "production",
  // The dummy key is only selectable on an explicit local `?turnstile=test` URL.
  // Supabase Auth must use Cloudflare's matching dummy secret in that isolated test project.
  turnstileSiteKey: testTurnstileMode ? "1x00000000000000000000AA" : "0x4AAAAAAGpFx2iPndDgQi6K"
};
