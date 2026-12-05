(function () {
  "use strict";

  const SUN_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const MOON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  // 1. Dynamic Year
  const yearEl = document.getElementById("y");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Theme Toggle
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  function syncThemeUI() {
    const isDark = document.documentElement.classList.contains("dark");
    if (themeIcon) themeIcon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(isDark));
  }

  themeToggle?.addEventListener("click", () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    syncThemeUI();
  });

  syncThemeUI();

  // 3. Mobile Menu
  const menuBtn = document.getElementById("menuBtn");
  const menuPanel = document.getElementById("menuPanel");

  function closeMenu() {
    if (!menuPanel || !menuBtn) return;
    menuPanel.classList.add("hidden");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn?.addEventListener("click", () => {
    if (!menuPanel) return;
    const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!isExpanded));
    menuPanel.classList.toggle("hidden");
  });

  menuPanel?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // 4. Scroll Reveal
  const revealEls = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("show"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute("data-reveal-delay") || 0);
          setTimeout(() => el.classList.add("show"), delay);
          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    revealEls.forEach((el) => {
      const section = el.closest("section");
      const siblings = section ? [...section.querySelectorAll("[data-reveal]")] : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.setAttribute("data-reveal-delay", String(Math.min(idx * 50, 180)));
      revealObserver.observe(el);
    });
  }

  // 5. Active Nav Link
  const navLinks = [...document.querySelectorAll("header nav a.nav-link[href^='#']")];
  const trackedTargets = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && trackedTargets.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );

    trackedTargets.forEach((el) => navObserver.observe(el));
  }

  // 6. Copy Email
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    const labelEl = btn.querySelector(".copy-label");
    const defaultLabel = labelEl ? labelEl.textContent : "";

    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-copy-email");
      if (!email || !labelEl) return;

      try {
        await navigator.clipboard.writeText(email);
        labelEl.textContent = "Tersalin";
      } catch {
        labelEl.textContent = email;
      }

      setTimeout(() => {
        labelEl.textContent = defaultLabel;
      }, 1800);
    });
  });

  // 7. Scroll to Top
  const scrollToTopBtn = document.getElementById("scrollToTop");
  if (scrollToTopBtn) {
    window.addEventListener(
      "scroll",
      () => {
        const visible = window.scrollY > 240;
        scrollToTopBtn.classList.toggle("opacity-0", !visible);
        scrollToTopBtn.classList.toggle("invisible", !visible);
        scrollToTopBtn.classList.toggle("opacity-100", visible);
        scrollToTopBtn.classList.toggle("visible", visible);
      },
      { passive: true }
    );

    scrollToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
})();
