(() => {
  "use strict";

  const dictionaries = window.CYBER_TRANSLATIONS || {};
  const supportedLanguages = ["ru", "en"];
  const languageButtons = document.querySelectorAll("[data-language]");
  let refreshJourneyLanguage = () => {};
  const safeStoredLanguage = () => {
    try {
      const saved = window.localStorage.getItem("cyber-security-language");
      return supportedLanguages.includes(saved) ? saved : "ru";
    } catch (_error) { return "ru"; }
  };

  const getLanguage = () => supportedLanguages.includes(document.documentElement.lang) ? document.documentElement.lang : "ru";
  const lookup = (key, language) => dictionaries[language]?.[key] ?? dictionaries.ru?.[key] ?? dictionaries.en?.[key] ?? key;

  function setLanguage(requested) {
    const language = supportedLanguages.includes(requested) ? requested : "ru";
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      // This one static, developer-authored title intentionally retains its language-neutral parenthetical.
      if (key === "heroTitle" && language === "ru") element.innerHTML = lookup(key, language);
      else element.textContent = lookup(key, language);
    });
    document.querySelectorAll("[data-i18n-aria], [data-i18n-alt]").forEach((element) => {
      ["aria-label", "alt"].forEach((attribute) => {
        const key = element.getAttribute(`data-i18n-${attribute === "aria-label" ? "aria" : "alt"}`);
        if (key) element.setAttribute(attribute, lookup(key, language));
      });
    });
    if (document.documentElement) document.documentElement.lang = language;
    const meta = dictionaries.meta?.[language] || dictionaries.meta?.ru || {};
    if (meta.title) document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description && meta.description) description.setAttribute("content", meta.description);
    languageButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
    try { window.localStorage.setItem("cyber-security-language", language); } catch (_error) { /* Storage is optional. */ }
    refreshJourneyLanguage();
  }

  window.CyberI18n = { setLanguage, getLanguage, text: (key, language = getLanguage()) => lookup(key, language) };
  languageButtons.forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.language)));

  const nav = document.querySelector("#site-nav");
  const menuButton = document.querySelector(".cs-menu-button");
  if (nav && menuButton) {
    const setMenuOpen = (open) => {
      nav.classList.toggle("is-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", lookup(open ? "closeNavLabel" : "openNavLabel", getLanguage()));
    };
    menuButton.addEventListener("click", () => setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  document.querySelectorAll(".cs-security-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const panelId = button.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  });

  const checker = document.querySelector("#checker-password");
  const checkerFeedback = document.querySelector("#checker-feedback");
  const checkerClear = document.querySelector("#checker-clear");
  if (checker && checkerFeedback && typeof window.passwordScore === "function") {
    const updateChecker = () => {
      if (!checker.value) {
        checkerFeedback.textContent = lookup("checkerStart", getLanguage());
        return;
      }
      const result = window.passwordScore(checker.value);
      if (!result || !["weak", "medium", "strong"].includes(result.level)) return;
      const key = result.level === "weak" ? "checkerWeak" : result.level === "medium" ? "checkerMedium" : "checkerStrong";
      checkerFeedback.textContent = `${lookup(key, getLanguage())} ${lookup("checkerRecommendation", getLanguage())}`;
    };
    checker.addEventListener("input", updateChecker);
    if (checkerClear) checkerClear.addEventListener("click", () => {
      checker.value = "";
      checkerFeedback.textContent = lookup("checkerStart", getLanguage());
      checker.focus();
    });
  }

  const networkDiagram = document.querySelector("[data-network-diagram]");
  if (networkDiagram) {
    const networkVisual = networkDiagram.querySelector(".cs-network-visual");
    const networkMotionPreference = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    if (networkVisual) {
      const resetNetworkVisual = () => {
        networkVisual.style.removeProperty("--network-dx");
        networkVisual.style.removeProperty("--network-dy");
      };
      networkDiagram.addEventListener("pointermove", (event) => {
        if (networkMotionPreference?.matches || event.pointerType === "touch") return;
        const bounds = networkDiagram.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const dx = ((event.clientX - bounds.left) / bounds.width - 0.5) * 1.5;
        const dy = ((event.clientY - bounds.top) / bounds.height - 0.5) * 1.5;
        networkVisual.style.setProperty("--network-dx", `${dx.toFixed(2)}px`);
        networkVisual.style.setProperty("--network-dy", `${dy.toFixed(2)}px`);
      });
      networkDiagram.addEventListener("pointerleave", resetNetworkVisual);
      if (networkMotionPreference?.addEventListener) {
        networkMotionPreference.addEventListener("change", (event) => {
          if (event.matches) resetNetworkVisual();
        });
      } else if (networkMotionPreference?.addListener) {
        networkMotionPreference.addListener((event) => {
          if (event.matches) resetNetworkVisual();
        });
      }
    }
  }

  const journey = document.querySelector("#admission-journey");
  if (journey) {
    const journeyTabs = Array.from(journey.querySelectorAll("[data-journey-tab]"));
    const journeyScenes = Array.from(journey.querySelectorAll("[data-journey-scene]"));
    const journeyTitle = journey.querySelector("#journey-scene-title");
    const journeyCopy = journey.querySelector("#journey-scene-copy");
    const journeyCurrentStep = journey.querySelector("#journey-current-step");
    const journeyPanel = journey.querySelector("#journey-panel");
    const journeyProgress = journey.querySelector(".cs-journey-progress");
    const journeyProgressFill = journeyProgress?.querySelector("span");
    const journeyPrevious = journey.querySelector("[data-journey-prev]");
    const journeyNext = journey.querySelector("[data-journey-next]");
    const journeyToggle = journey.querySelector("[data-journey-toggle]");
    const reducedMotion = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    if (journeyTabs.length === 5 && journeyScenes.length === 5 && journeyTitle && journeyCopy &&
        journeyCurrentStep && journeyPanel && journeyProgress && journeyProgressFill &&
        journeyPrevious && journeyNext && journeyToggle) {
      const duration = 5000;
      let currentStep = 0;
      let timer = null;
      let manuallyPaused = false;
      let hoverPaused = false;
      let focusPaused = false;

      function updateJourneyLabels() {
        journeyToggle.textContent = reducedMotion?.matches
          ? lookup("journeyReducedMotion", getLanguage())
          : lookup(manuallyPaused ? "journeyContinue" : "journeyPause", getLanguage());
        journeyToggle.disabled = Boolean(reducedMotion?.matches);
        journeyToggle.setAttribute("aria-pressed", String(manuallyPaused));
      }

      function canAutoplay() {
        const explicitKeyboardResume = document.activeElement === journeyToggle && !manuallyPaused;
        return !manuallyPaused && !hoverPaused && (!focusPaused || explicitKeyboardResume) && !reducedMotion?.matches;
      }

      function syncPlayback() {
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        journeyProgressFill.classList.remove("is-running");
        if (!canAutoplay()) return;
        // Restart the CSS progress animation with the next interval.
        void journeyProgressFill.offsetWidth;
        journeyProgressFill.classList.add("is-running");
        timer = window.setTimeout(() => setJourneyStep((currentStep + 1) % journeyTabs.length), duration);
      }

      function setJourneyStep(step) {
        currentStep = (step + journeyTabs.length) % journeyTabs.length;
        const sceneTitleKey = `journeyScene${currentStep + 1}Title`;
        const sceneCopyKey = `journeyScene${currentStep + 1}Copy`;
        journeyTitle.textContent = lookup(sceneTitleKey, getLanguage());
        journeyCopy.textContent = lookup(sceneCopyKey, getLanguage());
        journeyCurrentStep.textContent = String(currentStep + 1);
        journeyProgress.setAttribute("aria-valuenow", String(currentStep + 1));
        journeyTabs.forEach((tab, index) => {
          const isCurrent = index === currentStep;
          tab.setAttribute("aria-selected", String(isCurrent));
          tab.tabIndex = isCurrent ? 0 : -1;
          if (isCurrent) journeyPanel.setAttribute("aria-labelledby", tab.id);
        });
        journeyScenes.forEach((scene, index) => scene.classList.toggle("is-active", index === currentStep));
        syncPlayback();
      }

      journeyTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => setJourneyStep(index));
        tab.addEventListener("keydown", (event) => {
          let destination = null;
          if (event.key === "ArrowRight" || event.key === "ArrowDown") destination = (currentStep + 1) % journeyTabs.length;
          if (event.key === "ArrowLeft" || event.key === "ArrowUp") destination = (currentStep + journeyTabs.length - 1) % journeyTabs.length;
          if (event.key === "Home") destination = 0;
          if (event.key === "End") destination = journeyTabs.length - 1;
          if (destination === null) return;
          event.preventDefault();
          setJourneyStep(destination);
          journeyTabs[destination]?.focus();
        });
      });
      journeyPrevious.addEventListener("click", () => setJourneyStep(currentStep - 1));
      journeyNext.addEventListener("click", () => setJourneyStep(currentStep + 1));
      journeyToggle.addEventListener("click", () => {
        manuallyPaused = !manuallyPaused;
        updateJourneyLabels();
        syncPlayback();
      });
      journey.addEventListener("mouseenter", () => { hoverPaused = true; syncPlayback(); });
      journey.addEventListener("mouseleave", () => { hoverPaused = false; syncPlayback(); });
      journey.addEventListener("focusin", () => { focusPaused = true; syncPlayback(); });
      journey.addEventListener("focusout", (event) => {
        if (event.relatedTarget instanceof Node && journey.contains(event.relatedTarget)) return;
        focusPaused = false;
        syncPlayback();
      });
      if (reducedMotion?.addEventListener) reducedMotion.addEventListener("change", () => {
        updateJourneyLabels();
        syncPlayback();
      });
      else if (reducedMotion?.addListener) reducedMotion.addListener(() => {
        updateJourneyLabels();
        syncPlayback();
      });

      refreshJourneyLanguage = () => {
        updateJourneyLabels();
        journeyTitle.textContent = lookup(`journeyScene${currentStep + 1}Title`, getLanguage());
        journeyCopy.textContent = lookup(`journeyScene${currentStep + 1}Copy`, getLanguage());
      };
      setJourneyStep(0);
      refreshJourneyLanguage();
    }
  }

  const form = document.querySelector("#inquiry-form");
  const message = document.querySelector("#inquiry-message");
  const submit = document.querySelector("#inquiry-submit");
  if (form && message && submit) {
    async function logSubmissionFailure(error) {
      console.error("[application] Supabase submission failed:", error);
      const response = error?.context;
      if (response && typeof response.clone === "function") {
        try {
          const details = await response.clone().text();
          console.error("[application] Supabase response:", response.status, details || response.statusText);
          return;
        } catch (readError) {
          console.error("[application] Could not read Supabase error response:", readError);
        }
      }
      if (error?.message) console.error("[application] Error message:", error.message);
    }

    let isSubmitting = false;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submit.disabled || isSubmitting) return;
      const language = getLanguage();
      const name = form.querySelector('[name="name"]');
      const phone = form.querySelector('[name="phone"]');
      const purpose = form.querySelector('[name="purpose"]');
      const consent = form.querySelector('[name="consent"]');
      if (!name || !phone || !purpose || !consent) return;
      const phoneDigits = phone.value.replace(/\D/g, "");
      const invalid = !name.value.trim() ? [name, "errorName"]
        : (phoneDigits.length < 7 || phoneDigits.length > 15) ? [phone, "errorPhone"]
        : !purpose.value ? [purpose, "errorPurpose"]
        : !consent.checked ? [consent, "errorConsent"] : null;
      message.classList.remove("is-error", "is-success");
      if (invalid) {
        message.textContent = lookup(invalid[1], language);
        message.classList.add("is-error");
        invalid[0].focus();
        return;
      }
      isSubmitting = true;
      submit.disabled = true;
      const auth = window.cyberShieldAuth;
      if (!auth?.configured || !auth.client) {
        try {
          const storageKey = "cyber-security-applications";
          const previous = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
          const sameRecentSubmission = previous.some((item) => item.full_name === name.value.trim() &&
            item.phone === phone.value.trim() && item.purpose === purpose.value &&
            Date.now() - Date.parse(item.created_at) < 30000);
          if (sameRecentSubmission) {
            message.textContent = lookup("successLocal", language);
            message.classList.add("is-success");
            form.reset();
            return;
          }
          const application = {
            id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            full_name: name.value.trim(),
            phone: phone.value.trim(),
            purpose: purpose.value,
            preferred_contact: form.querySelector('[name="messenger"]')?.value || null,
            consent_given: true,
            status: "new",
            created_at: new Date().toISOString(),
            delivery: "local-demo"
          };
          window.localStorage.setItem(storageKey, JSON.stringify([application, ...previous].slice(0, 100)));
          message.textContent = lookup("successLocal", language);
          message.classList.add("is-success");
          form.reset();
        } catch (_error) {
          message.textContent = lookup("errorSend", language);
          message.classList.add("is-error");
        } finally {
          submit.disabled = false;
          isSubmitting = false;
        }
        return;
      }
      try {
        const { data, error } = await auth.client.functions.invoke("submit-application", { body: {
          full_name: name.value.trim(),
          purpose: purpose.value,
          preferred_contact: form.querySelector('[name="messenger"]')?.value || null,
          consent_given: true,
          website: form.querySelector('[name="website"]')?.value || ""
        } });
        if (error) throw error;
        message.textContent = data?.emailSent === false ? lookup("successEmailPartial", language) : lookup("successSend", language);
        message.classList.add("is-success");
        form.reset();
      } catch (error) {
        await logSubmissionFailure(error);
        message.textContent = lookup("errorSend", language);
        message.classList.add("is-error");
      } finally {
        submit.disabled = false;
        isSubmitting = false;
      }
    });
  }

  setLanguage(safeStoredLanguage());
})();
