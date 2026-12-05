(function () {
  "use strict";

  const SUN_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const MOON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Dynamic Year
  const yearEl = document.getElementById("y");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Theme Toggle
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

  // Mobile Menu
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

  // Subtle Depth Parallax on Hero Stage (Desktop pointer devices)
  const heroStage = document.getElementById("heroStage");
  const parallaxLayers = heroStage ? [...heroStage.querySelectorAll("[data-parallax]")] : [];

  if (heroStage && parallaxLayers.length && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    let rafId = 0;

    heroStage.addEventListener("pointermove", (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = heroStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        parallaxLayers.forEach((el) => {
          const factor = Number(el.getAttribute("data-parallax") || 0);
          const dx = (nx * factor * 18).toFixed(2);
          const dy = (ny * factor * 12).toFixed(2);
          el.style.translate = `${dx}px ${dy}px`;
        });
      });
    });

    heroStage.addEventListener("pointerleave", () => {
      if (rafId) cancelAnimationFrame(rafId);
      parallaxLayers.forEach((el) => {
        el.style.translate = "0px 0px";
      });
    });
  }

  // Scroll Reveal
  const revealEls = document.querySelectorAll("[data-reveal]");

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
      const container = el.closest("section, footer");
      const siblings = container ? [...container.querySelectorAll("[data-reveal]")] : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.setAttribute("data-reveal-delay", String(Math.min(idx * 55, 200)));
      revealObserver.observe(el);
    });
  }

  // Active Nav Link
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

  // Copy Email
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
})();
