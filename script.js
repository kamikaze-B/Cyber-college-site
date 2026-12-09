(() => {
  "use strict";

  const dictionaries = window.CYBER_TRANSLATIONS || {};
  const supportedLanguages = ["ru", "en"];
  const originals = new WeakMap();
  const originalAttributes = new WeakMap();
  const nav = document.querySelector(".primary-nav");
  const menuButton = document.querySelector(".menu-button");
  const languageButtons = document.querySelectorAll("[data-language]");

  function safeStoredLanguage() {
    try {
      const saved = window.localStorage.getItem("cyber-security-language");
      return supportedLanguages.includes(saved) ? saved : "ru";
    } catch (_error) {
      return "ru";
    }
  }

  function currentLanguage() {
    const current = document.documentElement?.lang;
    return supportedLanguages.includes(current) ? current : "ru";
  }

  function translateTextNode(node, language) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const original = originals.get(node);
    const trimmed = original.trim();
    if (!trimmed) return;
    const translated = dictionaries[language]?.[trimmed]
      || dictionaries.ru?.[trimmed]
      || dictionaries.en?.[trimmed]
      || trimmed;
    const start = original.match(/^\s*/)?.[0] || "";
    const end = original.match(/\s*$/)?.[0] || "";
    node.nodeValue = `${start}${translated}${end}`;
  }

  function setLanguage(requestedLanguage) {
    const language = supportedLanguages.includes(requestedLanguage) ? requestedLanguage : "ru";
    if (document.body && typeof NodeFilter !== "undefined") {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let textNode = walker.nextNode();
      while (textNode) {
        translateTextNode(textNode, language);
        textNode = walker.nextNode();
      }
    }

    document.querySelectorAll("[aria-label], [alt], [placeholder]").forEach((element) => {
      ["aria-label", "alt", "placeholder"].forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;
        let values = originalAttributes.get(element);
        if (!values) {
          values = {};
          originalAttributes.set(element, values);
        }
        if (!(attribute in values)) values[attribute] = element.getAttribute(attribute);
        const original = values[attribute];
        const translated = dictionaries[language]?.[original]
          || dictionaries.ru?.[original]
          || dictionaries.en?.[original]
          || original;
        element.setAttribute(attribute, translated);
      });
    });

    if (document.documentElement) document.documentElement.lang = language;
    const titleMap = dictionaries.meta || {};
    document.title = titleMap[language]?.title || titleMap.ru?.title || titleMap.en?.title || document.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", titleMap[language]?.description || titleMap.ru?.description || titleMap.en?.description || description.getAttribute("content") || "");
    }

    languageButtons.forEach((button) => {
      const isCurrent = button.getAttribute("data-language") === language;
      button.setAttribute("aria-pressed", String(isCurrent));
    });

    try {
      window.localStorage.setItem("cyber-security-language", language);
    } catch (_error) {
      // Language switching still works when browser storage is unavailable.
    }
  }

  window.CyberI18n = {
    setLanguage,
    getLanguage: currentLanguage,
    text: (key, language = currentLanguage()) => dictionaries.keys?.[language]?.[key] || dictionaries.keys?.ru?.[key] || dictionaries.keys?.en?.[key] || key,
  };

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.getAttribute("data-language")));
  });

  function setMenuOpen(isOpen) {
    if (!nav || !menuButton) return;
    nav.classList.toggle("is-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    const label = dictionaries.keys?.[currentLanguage()]?.[isOpen ? "closeNavigation" : "openNavigation"];
    if (label) menuButton.setAttribute("aria-label", label);
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", (event) => {
      if (event.target && typeof event.target.closest === "function" && event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) setMenuOpen(false);
    });
  }

  document.querySelectorAll(".security-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const details = toggle.nextElementSibling;
      if (!details) return;
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      details.hidden = expanded;
      const chevron = toggle.querySelector(".security-chevron");
      if (chevron) chevron.textContent = expanded ? "+" : "?";
    });
  });

  const checker = document.querySelector("#checker-password");
  const checkerFeedback = document.querySelector("#checker-feedback");
  const checkerMeter = document.querySelector(".password-checker .strength-meter");
  const checkerClear = document.querySelector("#checker-clear");
  const checkerStartText = "Start with a long, unique passphrase.";

  if (checker && checkerFeedback && checkerMeter && typeof window.passwordScore === "function") {
    checker.addEventListener("input", () => {
      const result = window.passwordScore(checker.value);
      if (!result || !result.level || !Array.isArray(result.recommendations)) return;
      checkerMeter.dataset.level = checker.value ? result.level : "";
      checkerFeedback.textContent = checker.value
        ? `${result.level[0].toUpperCase()}${result.level.slice(1)}: ${result.recommendations.join(" ")}`
        : checkerStartText;
    });

    if (checkerClear) {
      checkerClear.addEventListener("click", () => {
        checker.value = "";
        checkerMeter.dataset.level = "";
        checkerFeedback.textContent = checkerStartText;
        checker.focus();
      });
    }
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  setLanguage(safeStoredLanguage());
  if (menuButton && nav) setMenuOpen(false);
})();
