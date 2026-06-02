/* =============================================
   SUBASINI MISTRY PORTFOLIO — PURE JS
   ============================================= */

/* ---- BLOCK REPLIT BADGE (aggressive) ---- */
(function blockReplitBadge() {
  const SELECTORS = [
    "#replit-badge",
    ".__replit-ui",
    ".replit-badge",
    '[data-testid="replit-badge"]',
    '[class*="replit-badge"]',
    '[id*="replit-badge"]',
    'a[href*="replit.com/badge"]',
  ];
  function removeAll(mutations) {
    SELECTORS.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => el.remove());
    });
    // Remove any iframes or scripts injected by Replit
    document.querySelectorAll("iframe, script").forEach((el) => {
      const src = el.src || el.getAttribute("src") || "";
      if (src.includes("replit.com") || src.includes("replit.co")) el.remove();
    });
    // Remove fixed bottom-right injected divs (common badge placement)
    document.querySelectorAll("body > div").forEach((el) => {
      const s = el.style;
      if (
        s.position === "fixed" &&
        (s.bottom === "0px" || s.bottom === "0" || parseInt(s.bottom) < 32) &&
        (s.right === "0px" || s.right === "0" || parseInt(s.right) < 32)
      )
        el.remove();
    });
  }
  // Run immediately + after DOM ready
  removeAll();
  document.addEventListener("DOMContentLoaded", removeAll);
  window.addEventListener("load", removeAll);
  // Keep watching for dynamic injection
  const obs = new MutationObserver(removeAll);
  obs.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: false,
  });
})();

/* ---- THEME SYSTEM ---- */
const THEMES = ["system", "light", "dark"];
const THEME_LABELS = { system: "Auto", light: "Light", dark: "Dark" };
let currentTheme = localStorage.getItem("theme") || "system";

function getSystemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(theme) {
  const resolved =
    theme === "system" ? (getSystemPrefersDark() ? "dark" : "light") : theme;
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-resolved", resolved);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme)
    metaTheme.content = resolved === "dark" ? "#0b0f1a" : "#6366f1";
}

function updateThemeBtn() {
  const label = document.getElementById("theme-label");
  if (label) label.textContent = THEME_LABELS[currentTheme];
  document
    .querySelectorAll(".t-icon")
    .forEach((ic) => ic.classList.remove("active"));
  const map = { system: "icon-auto", light: "icon-sun", dark: "icon-moon" };
  const target = document.querySelector("." + map[currentTheme]);
  if (target) target.classList.add("active");
}

function cycleTheme() {
  const idx = THEMES.indexOf(currentTheme);
  currentTheme = THEMES[(idx + 1) % THEMES.length];
  localStorage.setItem("theme", currentTheme);
  applyTheme(currentTheme);
  updateThemeBtn();
}

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (currentTheme === "system") applyTheme("system");
  });

const themeBtn = document.getElementById("theme-btn");
if (themeBtn) themeBtn.addEventListener("click", cycleTheme);
applyTheme(currentTheme);
updateThemeBtn();

/* ---- OPEN-TO-WORK PROGRESS BAR ---- */
function animateOTWBar() {
  const fill = document.getElementById("otw-bar-fill");
  if (!fill) return;
  // Trigger after a short delay for visual effect
  setTimeout(() => {
    fill.style.width = "100%";
  }, 600);
}
window.addEventListener("load", animateOTWBar);

/* ---- HAMBURGER MENU ---- */
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");
const navBackdrop = document.getElementById("nav-backdrop");
let menuOpen = false;

function openMenu() {
  menuOpen = true;
  hamburger.setAttribute("aria-expanded", "true");
  navLinks.classList.add("open");
  navBackdrop.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeMenu() {
  menuOpen = false;
  hamburger.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
  navBackdrop.classList.remove("open");
  document.body.style.overflow = "";
}

if (hamburger)
  hamburger.addEventListener("click", () =>
    menuOpen ? closeMenu() : openMenu(),
  );
if (navBackdrop) navBackdrop.addEventListener("click", closeMenu);

if (navLinks) {
  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuOpen) closeMenu();
});

/* ---- STICKY HEADER + SCROLL PROGRESS ---- */
const header = document.getElementById("site-header");
const progressFill = document.getElementById("nav-progress-fill");
const sections = document.querySelectorAll("section[id]");

function updateProgress() {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) * 100 : 0;
  if (progressFill) progressFill.style.width = pct + "%";
}

function onScroll() {
  const scrollY = window.scrollY;
  if (header) header.classList.toggle("scrolled", scrollY > 20);
  updateProgress();
  updateActiveLink();
}
window.addEventListener("scroll", onScroll, { passive: true });
updateProgress();

function updateActiveLink() {
  const scrollMid = window.scrollY + window.innerHeight / 3;
  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const bot = top + sec.offsetHeight;
    const link = document.querySelector(`.nav-link[href="#${sec.id}"]`);
    if (link)
      link.classList.toggle("active", scrollMid >= top && scrollMid < bot);
  });
}

/* ---- INTERSECTION OBSERVER — REVEAL ---- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseInt(el.dataset.delay || "0", 10);
      setTimeout(() => el.classList.add("visible"), delay);
      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -36px 0px" },
);

document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));

/* ---- SKILL BARS ---- */
const barObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      const pct = bar.dataset.pct || "0";
      setTimeout(() => {
        bar.style.width = pct + "%";
      }, 200);
      barObserver.unobserve(bar);
    });
  },
  { threshold: 0.3 },
);

document
  .querySelectorAll(".skill-fill")
  .forEach((bar) => barObserver.observe(bar));

/* ---- COUNTER ANIMATION ---- */
function animateCount(el, target, duration = 1200) {
  let start = null;
  const step = (ts) => {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      animateCount(el, parseInt(el.dataset.target, 10));
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 },
);

document
  .querySelectorAll(".stat-num[data-target]")
  .forEach((el) => counterObserver.observe(el));

/* ---- SMOOTH SCROLL ---- */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

/* ---- RESUME MODAL ---- */
const resumeModal = document.getElementById("resume-modal");
const openResumeBtn = document.getElementById("open-resume-btn");
const modalClose = document.getElementById("modal-close");
const modalCloseBtn = document.getElementById("modal-close-btn");

function openModal() {
  if (!resumeModal) return;
  resumeModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => resumeModal.classList.add("open"));
}

function closeModal() {
  if (!resumeModal) return;
  resumeModal.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => resumeModal.setAttribute("aria-hidden", "true"), 350);
}

if (openResumeBtn) openResumeBtn.addEventListener("click", openModal);
if (modalClose) modalClose.addEventListener("click", closeModal);
if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);

if (resumeModal) {
  resumeModal.addEventListener("click", (e) => {
    if (e.target === resumeModal) closeModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    resumeModal &&
    !resumeModal.hasAttribute("aria-hidden", "true")
  ) {
    closeModal();
  }
});

/* ---- PWA SERVICE WORKER ---- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

/* ---- PWA INSTALL PROMPT ---- */
let deferredInstallPrompt = null;
const installBanner = document.getElementById("pwa-install-banner");
const installBtn = document.getElementById("pwa-install-btn");
const dismissBtn = document.getElementById("pwa-dismiss-btn");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;

  // Don't show if user already dismissed this session
  if (sessionStorage.getItem("pwa-dismissed")) return;

  if (installBanner) {
    installBanner.hidden = false;
    // Small delay so page is rendered first
    setTimeout(() => installBanner.removeAttribute("hidden"), 3000);
  }
});

if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") {
      installBanner.hidden = true;
    }
    deferredInstallPrompt = null;
  });
}

if (dismissBtn) {
  dismissBtn.addEventListener("click", () => {
    installBanner.hidden = true;
    sessionStorage.setItem("pwa-dismissed", "1");
  });
}

window.addEventListener("appinstalled", () => {
  if (installBanner) installBanner.hidden = true;
  deferredInstallPrompt = null;
});
