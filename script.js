const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".primary-nav");

function setMenuOpen(isOpen) {
  nav.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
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

document.querySelector("#year").textContent = new Date().getFullYear();

document.querySelectorAll(".security-toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const details = toggle.nextElementSibling;
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    details.hidden = expanded;
    toggle.querySelector(".security-chevron").textContent = expanded ? "+" : "−";
  });
});

const checker = document.querySelector("#checker-password");
const checkerFeedback = document.querySelector("#checker-feedback");
const checkerMeter = document.querySelector(".password-checker .strength-meter");
if (checker) {
  checker.addEventListener("input", () => {
    const result = window.passwordScore(checker.value);
    checkerMeter.dataset.level = checker.value ? result.level : "";
    checkerFeedback.textContent = checker.value ? `${result.level[0].toUpperCase()}${result.level.slice(1)}: ${result.recommendations.join(" ")}` : "Start with a long, unique passphrase.";
  });
  document.querySelector("#checker-clear").addEventListener("click", () => {
    checker.value = "";
    checkerMeter.dataset.level = "";
    checkerFeedback.textContent = "Start with a long, unique passphrase.";
    checker.focus();
  });
}
