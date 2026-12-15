(function () {
  const results = document.querySelector("#results"); const tests = []; const assert = (name, condition) => tests.push({ name, passed: Boolean(condition) }); const levels = window.cyberQuestData || [];
  assert("has five levels", levels.length === 5); assert("has twenty-five questions", levels.reduce((sum, level) => sum + level.questions.length, 0) === 25); assert("each level has five questions", levels.every((level) => level.questions.length === 5));
  assert("all answers point to an option", levels.every((level) => level.questions.every((item) => Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.options.ru.length)));
  assert("every question has RU and EN text", levels.every((level) => level.questions.every((item) => item.q.ru && item.q.en && item.explanation.ru && item.explanation.en)));
  assert("quest never defines password storage", !document.body.textContent.includes("localStorage.setItem(\"password"));
  tests.forEach(({ name, passed }) => { const item = document.createElement("li"); item.textContent = `${passed ? "PASS" : "FAIL"}: ${name}`; item.dataset.status = passed ? "pass" : "fail"; results.append(item); }); document.title = tests.every(({ passed }) => passed) ? "PASS - Cyber quest tests" : "FAIL - Cyber quest tests";
})();
