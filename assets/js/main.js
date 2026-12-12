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

  // Scroll Progress Hairline
  const scrollProgressEl = document.getElementById("scrollProgress");

  function updateScrollProgress(scrollTop) {
    if (!scrollProgressEl) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    scrollProgressEl.style.opacity = scrollTop > 24 ? "1" : "0";
  }

  // Smooth Inertia Scrolling (Lenis with native fallback)
  let lenis = null;
  const glideEase = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

  if (!prefersReducedMotion && typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      duration: 1.25,
      easing: glideEase,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.2,
    });

    function lenisRaf(time) {
      lenis.raf(time);
      requestAnimationFrame(lenisRaf);
    }

    requestAnimationFrame(lenisRaf);

    lenis.on("scroll", ({ scroll }) => {
      updateScrollProgress(scroll);
    });
  } else {
    window.addEventListener(
      "scroll",
      () => updateScrollProgress(window.scrollY),
      { passive: true }
    );
  }

  updateScrollProgress(window.scrollY);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;

      closeMenu();
      if (href === "#home") setActiveNav("");

      if (lenis) {
        e.preventDefault();
        lenis.scrollTo(target, {
          offset: href === "#home" ? 0 : -72,
          duration: 1.25,
          easing: glideEase,
        });
      }
    });
  });

  // Depth Parallax on Hero Stage (scroll-linked on all devices + pointer on desktop)
  const heroSection = document.getElementById("home");
  const heroStage = document.getElementById("heroStage");
  const parallaxLayers = heroStage ? [...heroStage.querySelectorAll("[data-parallax]")] : [];

  if (heroStage && parallaxLayers.length && !prefersReducedMotion) {
    let pointerNx = 0;
    let pointerNy = 0;
    let rafId = 0;

    function updateParallax() {
      rafId = 0;
      const heroHeight = heroSection ? heroSection.offsetHeight : 600;
      const currentScroll = lenis ? lenis.scroll : window.scrollY;
      const clampedScroll = Math.max(0, Math.min(currentScroll, heroHeight));

      parallaxLayers.forEach((el) => {
        const factor = Number(el.getAttribute("data-parallax") || 0);
        const pointerDx = pointerNx * factor * 18;
        const pointerDy = pointerNy * factor * 12;
        const scrollDy = clampedScroll * factor * 0.45;
        el.style.translate = `${pointerDx.toFixed(2)}px ${(pointerDy + scrollDy).toFixed(2)}px`;
      });
    }

    function scheduleParallax() {
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    }

    if (lenis) {
      lenis.on("scroll", scheduleParallax);
    } else {
      window.addEventListener("scroll", scheduleParallax, { passive: true });
    }

    if (window.matchMedia("(pointer: fine)").matches) {
      heroStage.addEventListener("pointermove", (e) => {
        const rect = heroStage.getBoundingClientRect();
        pointerNx = (e.clientX - rect.left) / rect.width - 0.5;
        pointerNy = (e.clientY - rect.top) / rect.height - 0.5;
        scheduleParallax();
      });

      heroStage.addEventListener("pointerleave", () => {
        pointerNx = 0;
        pointerNy = 0;
        scheduleParallax();
      });
    }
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
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );

    revealEls.forEach((el) => {
      const container = el.closest("section, footer");
      const siblings = container ? [...container.querySelectorAll("[data-reveal]")] : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.setAttribute("data-reveal-delay", String(Math.min(idx * 80, 240)));
      revealObserver.observe(el);
    });
  }

  // Active Nav Link
  const navLinks = [...document.querySelectorAll("header nav a.nav-link[href^='#']")];
  const homeEl = document.getElementById("home");
  const trackedTargets = [
    ...(homeEl ? [homeEl] : []),
    ...navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean),
  ];

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      if (id && link.getAttribute("href") === `#${id}`) {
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
          if (!entry.isIntersecting || !entry.target.id) return;
          setActiveNav(entry.target.id === "home" ? "" : entry.target.id);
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
