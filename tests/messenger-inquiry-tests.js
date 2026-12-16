(async () => {
  const results = document.querySelector("#results");
  const tests = [];
  const assert = (name, condition) => tests.push({ name, passed: Boolean(condition) });
  const read = (path) => fetch(path).then((response) => response.text());

  const [html, script, config, edgeFunction] = await Promise.all([
    read("../index.html"),
    read("../script.js"),
    read("../contact-config.js"),
    read("../supabase/functions/submit-application/index.ts")
  ]);

  assert("Telegram username is configured without secrets", config.includes('consultationTelegram: "Mtobkm"') && !/(service_role|resend|smtp|secret)/i.test(config));
  assert("contact block contains WhatsApp and Telegram links", html.includes("consultation-whatsapp") && html.includes("consultation-telegram"));
  assert("contact block has Telegram username target", script.includes("https://t.me/${consultationTelegram}"));
  assert("form offers WhatsApp and Telegram", html.includes('value="whatsapp"') && html.includes('value="telegram"'));
  assert("form has Telegram fallback action", html.includes("inquiry-telegram") && html.includes("inquiry-copy-message"));
  assert("selected messenger is sent to submit-application", script.includes("preferred_contact: preferredContact") && edgeFunction.includes("preferred_contact"));
  assert("WhatsApp URL includes an encoded prepared message", script.includes("https://wa.me/${phone}?text=${encodeURIComponent(messageText)}"));
  assert("Telegram URL includes an encoded prepared message", script.includes("https://t.me/${username}?text=${encodeURIComponent(messageText)}"));
  assert("emailSent does not control messenger routing", !script.includes("emailSent"));
  assert("copy fallback uses the Clipboard API", script.includes("navigator.clipboard.writeText(preparedMessage)"));
  assert("double-submit protection remains enabled", script.includes("if (submit.disabled || isSubmitting) return") && script.includes("form.addEventListener(\"submit\""));

  tests.forEach(({ name, passed }) => {
    const item = document.createElement("li");
    item.textContent = `${passed ? "PASS" : "FAIL"}: ${name}`;
    item.dataset.status = passed ? "pass" : "fail";
    results.appendChild(item);
  });
  document.title = tests.every(({ passed }) => passed) ? "PASS - Messenger inquiry tests" : "FAIL - Messenger inquiry tests";
})();
