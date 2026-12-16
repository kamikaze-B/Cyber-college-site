(() => {
  "use strict";

  const dictionaries = window.CYBER_TRANSLATIONS || {};
  const supportedLanguages = ["ru", "en"];
  const languageButtons = document.querySelectorAll("[data-language]");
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
      element.textContent = lookup(key, language);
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
    if (window.CyberCatalog?.setLanguage) window.CyberCatalog.setLanguage(language);
    try { window.localStorage.setItem("cyber-security-language", language); } catch (_error) { /* Storage is optional. */ }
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

  const viewScreens = Array.from(document.querySelectorAll("[data-view]"));
  const viewLinks = Array.from(document.querySelectorAll(".cs-nav [data-view-link]"));
  if (viewScreens.length) {
    const syncViewFromHash = () => {
      const hashId = window.location.hash.slice(1);
      const hashTarget = hashId ? document.getElementById(hashId) : null;
      const targetView = hashTarget?.closest("[data-view]")
        || (hashId === "" || hashId === "top" ? document.querySelector('[data-view="home"]') || viewScreens[0] : null);
      if (!targetView) return;
      viewScreens.forEach((screen) => {
        const active = screen === targetView;
        screen.hidden = !active;
        screen.setAttribute("aria-hidden", String(!active));
      });
      const activeView = targetView.getAttribute("data-view");
      viewLinks.forEach((link) => {
        if (link.getAttribute("data-view-link") === activeView) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      if (hashTarget && typeof hashTarget.scrollIntoView === "function") hashTarget.scrollIntoView({ block: "start" });
    };
    window.addEventListener("hashchange", syncViewFromHash);
    syncViewFromHash();
  }

  const eventList = document.querySelector("[data-events-list]");
  const eventEmpty = document.querySelector("[data-events-empty]");
  const eventFilters = Array.from(document.querySelectorAll("[data-event-filter]"));
  if (eventList && eventEmpty && eventFilters.length) {
    const eventCatalog = [
      { category: "event", titleKey: "eventMobileTitle", copyKey: "eventMobileCopy", sourceKey: "eventSource", url: "https://lace.edupage.org/news/?gtnid=7" }
    ];
    const eventCards = eventCatalog.map((record) => {
      const card = document.createElement("article");
      card.className = "cs-event-card";
      card.dataset.eventCategory = record.category;
      const title = document.createElement("h3");
      title.setAttribute("data-i18n", record.titleKey);
      const copy = document.createElement("p");
      copy.setAttribute("data-i18n", record.copyKey);
      const source = document.createElement("a");
      source.href = record.url;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.setAttribute("data-i18n", record.sourceKey);
      card.append(title, copy, source);
      eventList.append(card);
      return card;
    });
    const setEventFilter = (category) => {
      let visibleCount = 0;
      eventCards.forEach((card) => {
        const visible = category === "all" || card.dataset.eventCategory === category;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      eventEmpty.hidden = visibleCount !== 0;
      eventFilters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter.dataset.eventFilter === category)));
    };
    eventFilters.forEach((filter) => filter.addEventListener("click", () => setEventFilter(filter.dataset.eventFilter)));
    setEventFilter("all");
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

  const butterfly = document.querySelector("[data-butterfly]");
  if (butterfly) {
    const butterflyMotionPreference = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    let flapTimeoutId = 0;
    const clearButterflyMotion = () => {
      window.clearTimeout(flapTimeoutId);
      butterfly.classList.remove("is-hovering", "is-flapping");
    };
    const triggerButterflyFlap = () => {
      if (butterflyMotionPreference?.matches) return;
      butterfly.classList.remove("is-flapping");
      void butterfly.getBoundingClientRect();
      butterfly.classList.add("is-flapping");
      window.clearTimeout(flapTimeoutId);
      flapTimeoutId = window.setTimeout(() => {
        butterfly.classList.remove("is-flapping");
      }, 2200);
    };
    butterfly.addEventListener("pointerenter", () => {
      if (!butterflyMotionPreference?.matches) butterfly.classList.add("is-hovering");
    });
    butterfly.addEventListener("pointerleave", () => {
      butterfly.classList.remove("is-hovering");
    });
    butterfly.addEventListener("pointercancel", () => {
      butterfly.classList.remove("is-hovering");
    });
    butterfly.addEventListener("click", triggerButterflyFlap);
    if (butterflyMotionPreference?.addEventListener) {
      butterflyMotionPreference.addEventListener("change", (event) => {
        if (event.matches) clearButterflyMotion();
      });
    } else if (butterflyMotionPreference?.addListener) {
      butterflyMotionPreference.addListener((event) => {
        if (event.matches) clearButterflyMotion();
      });
    }
  }

  const studentPath = document.querySelector("[data-student-path]");
  if (studentPath) {
    const pathSteps = Array.from(studentPath.querySelectorAll("[data-path-step]"));
    if (pathSteps.length === 5) {
      const setCurrentPathStep = (currentIndex) => {
        pathSteps.forEach((step, index) => {
          if (index === currentIndex) step.setAttribute("aria-current", "step");
          else step.removeAttribute("aria-current");
        });
      };
      const syncPathWithHash = () => {
        const currentIndex = pathSteps.findIndex((step) => step.getAttribute("href") === window.location.hash);
        if (currentIndex >= 0) setCurrentPathStep(currentIndex);
      };
      pathSteps.forEach((step, index) => step.addEventListener("click", () => setCurrentPathStep(index)));
      window.addEventListener("hashchange", syncPathWithHash);
      syncPathWithHash();
      if (!pathSteps.some((step) => step.getAttribute("aria-current") === "step")) setCurrentPathStep(0);
    }
  }

  const form = document.querySelector("#inquiry-form");
  const message = document.querySelector("#inquiry-message");
  const submit = document.querySelector("#inquiry-submit");
  if (form && message && submit) {
    let isSubmitting = false;
    const whatsappLink = document.querySelector("#inquiry-whatsapp");
    const telegramLink = document.querySelector("#inquiry-telegram");
    const copyMessageButton = document.querySelector("#inquiry-copy-message");
    const contactConfig = window.CYBER_CONTACTS || {};
    const purposeLabels = {
      admissions_consultation: "Консультация по поступлению",
      open_day: "День открытых дверей",
      trial_lesson: "Пробный урок"
    };
    const contactLabels = { whatsapp: "WhatsApp", telegram: "Telegram" };
    const messengerIcons = {
      whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7a12 12 0 0 0 5.8 1.5h.1c6.6 0 12-5.4 12-12 0-3.2-1.3-6.1-3.7-8.3Z"/><path d="M17.6 14.7c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.4.8-1.4.1-.2.1-.4 0-.6l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.4 3.3c.2.2 2.4 3.7 5.8 5.2.8.3 1.4.2 2 .1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4Z"/></svg>',
      telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.7 3.4 2.8 10.7c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.5c.2.6.1.9.7.9.5 0 .7-.2.9-.7l2.3-2.2 4.8 3.5c.9.5 1.6.3 1.8-.8l3.1-14.6c.3-1.4-.5-2-1.3-1.6ZM8.1 13.4l10.7-6.7c.5-.3 1-.1.6.2l-8.7 7.8-.3 3.9-1.6-5.2-.7-.2Z"/></svg>'
    };
    const buildMessage = (fullName, phoneNumber, purposeValue, preferredContact) => [
        contactConfig.collegeName || "Инженерный колледж Light Academy",
        `Имя: ${fullName}`,
        `Телефон: ${phoneNumber}`,
        `Цель обращения: ${purposeLabels[purposeValue] || purposeValue}`,
        `Предпочтительный способ связи: ${contactLabels[preferredContact] || "Не выбран"}`
      ].join("\n");
    const buildWhatsAppUrl = (messageText) => {
      const phone = String(contactConfig.consultationWhatsApp || "");
      return /^\d{8,15}$/.test(phone) ? `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}` : null;
    };
    const buildTelegramUrl = (messageText) => {
      const username = String(contactConfig.consultationTelegram || "").replace(/^@/, "");
      return /^[A-Za-z0-9_]{5,32}$/.test(username) ? `https://t.me/${username}?text=${encodeURIComponent(messageText)}` : null;
    };
    const setMessengerLink = (link, url) => {
      if (!link) return;
      link.href = url || "#";
      link.hidden = !url;
    };
    const openMessenger = (url) => {
      if (!url) return false;
      const popup = window.open(url, "_blank", "noopener,noreferrer");
      return Boolean(popup);
    };
    let preparedMessage = "";
    const consultationPhone = String(contactConfig.consultationWhatsApp || "");
    const consultationTelegram = String(contactConfig.consultationTelegram || "").replace(/^@/, "");
    const contactCard = document.querySelector(".cs-contact-card");
    if (contactCard && /^\d{8,15}$/.test(consultationPhone) && !contactCard.querySelector("[data-consultation-contact]")) {
      const contactParagraph = document.createElement("p");
      contactParagraph.dataset.consultationContact = "true";
      const label = document.createElement("span");
      label.setAttribute("data-i18n", "consultationContactLabel");
      const phoneLink = document.createElement("a");
      phoneLink.href = `tel:+${consultationPhone}`;
      phoneLink.textContent = `+${consultationPhone}`;
      contactParagraph.append(label, document.createTextNode(" "), phoneLink);
      contactCard.append(contactParagraph);
    }
    const contactMessengers = document.querySelector("#consultation-messengers");
    const contactWhatsApp = document.querySelector("#consultation-whatsapp");
    const contactTelegram = document.querySelector("#consultation-telegram");
    if (contactMessengers && /^\d{8,15}$/.test(consultationPhone) && /^[A-Za-z0-9_]{5,32}$/.test(consultationTelegram)) {
      contactWhatsApp.href = `https://wa.me/${consultationPhone}`;
      contactTelegram.href = `https://t.me/${consultationTelegram}`;
      const telegramLabel = contactTelegram.querySelector("[data-i18n='consultationTelegram']");
      if (telegramLabel) {
        telegramLabel.textContent = `@${consultationTelegram}`;
        telegramLabel.removeAttribute("data-i18n");
      }
      contactWhatsApp.querySelector(".cs-messenger-icon")?.replaceChildren();
      contactWhatsApp.querySelector(".cs-messenger-icon")?.insertAdjacentHTML("afterbegin", messengerIcons.whatsapp);
      contactTelegram.querySelector(".cs-messenger-icon")?.replaceChildren();
      contactTelegram.querySelector(".cs-messenger-icon")?.insertAdjacentHTML("afterbegin", messengerIcons.telegram);
      contactMessengers.hidden = false;
    }
    telegramLink?.querySelector(".cs-messenger-icon")?.replaceChildren();
    telegramLink?.querySelector(".cs-messenger-icon")?.insertAdjacentHTML("afterbegin", messengerIcons.telegram);
    const resetMessengerLinks = () => {
      setMessengerLink(whatsappLink, null);
      setMessengerLink(telegramLink, null);
      if (copyMessageButton) copyMessageButton.hidden = true;
    };
    resetMessengerLinks();
    copyMessageButton?.addEventListener("click", async () => {
      if (!preparedMessage) return;
      try {
        await navigator.clipboard.writeText(preparedMessage);
        message.textContent = lookup("copySuccess", getLanguage());
      } catch {
        message.textContent = lookup("copyError", getLanguage());
      }
    });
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
      resetMessengerLinks();
      const invalid = name.value.trim().length < 2 || name.value.trim().length > 160 ? [name, "errorName"]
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
        message.textContent = lookup("serviceUnavailable", language);
        message.classList.add("is-error");
        submit.disabled = false;
        isSubmitting = false;
        return;
      }
      const fullName = name.value.trim();
      const phoneValue = phone.value.trim();
      const purposeValue = purpose.value;
      const preferredContact = form.querySelector('[name="messenger"]')?.value || null;
      try {
        const { data, error } = await auth.client.functions.invoke("submit-application", { body: {
          full_name: fullName,
          phone: phoneValue,
          purpose: purposeValue,
          preferred_contact: preferredContact,
          consent_given: true,
          website: form.querySelector('[name="website"]')?.value || ""
        } });
        if (error) throw error;
        if (!data?.ok) throw new Error("application_save_failed");
        preparedMessage = buildMessage(fullName, phoneValue, purposeValue, preferredContact);
        const whatsappUrl = buildWhatsAppUrl(preparedMessage);
        const telegramUrl = buildTelegramUrl(preparedMessage);
        const selectedUrl = preferredContact === "telegram" ? telegramUrl : whatsappUrl;
        setMessengerLink(whatsappLink, preferredContact === "telegram" ? null : whatsappUrl);
        setMessengerLink(telegramLink, preferredContact === "whatsapp" ? null : telegramUrl);
        if (copyMessageButton) copyMessageButton.hidden = preferredContact === "whatsapp";
        const openedMessenger = preferredContact ? openMessenger(selectedUrl) : false;
        message.textContent = preferredContact ? lookup("successWhatsApp", language) : lookup("chooseMessenger", language);
        if (preferredContact && !openedMessenger && selectedUrl) message.textContent += ` ${lookup("whatsappManual", language)}`;
        message.classList.add("is-success");
        form.reset();
      } catch (error) {
        const status = Number(error?.context?.status || error?.status || 0);
        message.textContent = status === 429 ? lookup("errorRateLimit", language)
          : status === 403 ? lookup("errorOrigin", language)
            : status === 503 ? lookup("errorService", language)
              : lookup("errorSend", language);
        message.classList.add("is-error");
      } finally {
        submit.disabled = false;
        isSubmitting = false;
      }
    });
  }

  setLanguage(safeStoredLanguage());
})();
