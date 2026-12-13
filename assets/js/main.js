(function () {
  "use strict";

  const SUN_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const MOON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Intro Signature Splash
  const introSplash = document.getElementById("introSplash");
  if (introSplash) {
    if (prefersReducedMotion) {
      introSplash.remove();
    } else {
      let dismissed = false;
      document.documentElement.style.overflow = "hidden";

      function dismissSplash() {
        if (dismissed) return;
        dismissed = true;
        introSplash.classList.add("is-done");
        document.documentElement.style.overflow = "";
        setTimeout(() => introSplash.remove(), 680);
      }

      setTimeout(dismissSplash, 1600);
      introSplash.addEventListener("pointerdown", dismissSplash, { once: true });
    }
  }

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

  // Scroll-Linked Word Highlight in #aboutLead
  const aboutLead = document.getElementById("aboutLead");
  if (aboutLead) {
    const words = aboutLead.textContent.trim().split(/\s+/).filter(Boolean);
    aboutLead.textContent = "";
    const wordSpans = words.map((word, idx) => {
      const span = document.createElement("span");
      span.className = "about-word";
      span.textContent = word;
      aboutLead.appendChild(span);
      if (idx < words.length - 1) {
        aboutLead.appendChild(document.createTextNode(" "));
      }
      return span;
    });

    if (prefersReducedMotion) {
      wordSpans.forEach((span) => span.classList.add("is-lit"));
    } else {
      let aboutRaf = 0;

      function updateAboutWords() {
        aboutRaf = 0;
        const rect = aboutLead.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const startY = vh * 0.82;
        const endY = vh * 0.36;
        const progress = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)));
        const litCount = Math.round(progress * wordSpans.length);
        wordSpans.forEach((span, idx) => {
          span.classList.toggle("is-lit", idx < litCount);
        });
      }

      function scheduleAboutWords() {
        if (!aboutRaf) {
          aboutRaf = requestAnimationFrame(updateAboutWords);
        }
      }

      if (lenis) {
        lenis.on("scroll", scheduleAboutWords);
      } else {
        window.addEventListener("scroll", scheduleAboutWords, { passive: true });
      }
      window.addEventListener("resize", scheduleAboutWords, { passive: true });
      updateAboutWords();
    }
  }

  // Editorial Count-Up Metrics
  const countEls = [...document.querySelectorAll("[data-count-to]")];
  if (countEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      countEls.forEach((el) => {
        const target = Number(el.getAttribute("data-count-to") || 0);
        const suffix = el.getAttribute("data-count-suffix") || "";
        el.textContent = `${target}${suffix}`;
      });
    } else {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            countObserver.unobserve(el);

            const target = Number(el.getAttribute("data-count-to") || 0);
            const suffix = el.getAttribute("data-count-suffix") || "";
            const duration = 1100;
            const start = performance.now();

            function step(now) {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 4);
              el.textContent = `${Math.round(eased * target)}${suffix}`;
              if (t < 1) {
                requestAnimationFrame(step);
              } else {
                el.textContent = `${target}${suffix}`;
              }
            }

            requestAnimationFrame(step);
          });
        },
        { threshold: 0.4 }
      );

      countEls.forEach((el) => countObserver.observe(el));
    }
  }

  // Arc / Fan Exhibition Gallery (Infinite circular 5-card loop)
  const arcStage = document.getElementById("arcStage");
  const projectSteps = [...document.querySelectorAll("#projectSteps .project-step")];
  const arcTitle = document.getElementById("arcTitle");
  const arcDesc = document.getElementById("arcDesc");

  if (arcStage) {
    const projectsSection = document.getElementById("projects");
    const cards = [...arcStage.querySelectorAll(".arc-card")];
    const total = cards.length;
    const AUTO_MS = 4000;
    let currentPos = 0;
    let targetPos = null;
    let lastReportedIdx = -1;
    let rafId = null;
    let autoTimer = null;
    let lastTime = 0;
    let userStopped = false;
    let isInView = false;

    function shortestDelta(from, to) {
      let d = ((to - from) % total + total) % total;
      if (d > total / 2) d -= total;
      return d;
    }

    function getNearestIdx() {
      return ((Math.round(currentPos) % total) + total) % total;
    }

    function renderArc() {
      if (!total) return;
      const mobile = window.innerWidth < 640;
      const cardW = cards[0].offsetWidth || (mobile ? 270 : 380);
      const stepX = cardW * (mobile ? 0.9 : 0.95);
      const yCoeff = mobile ? 24 : 32;

      cards.forEach((card, idx) => {
        const diff = shortestDelta(currentPos, idx);
        const absDiff = Math.abs(diff);

        const x = diff * stepX;
        const y = yCoeff * diff * diff;
        const rot = diff * (mobile ? 7 : 8);
        const scale = Math.max(0.84, 1 - absDiff * 0.06);
        const opacity =
          absDiff <= 1.8
            ? 1 - absDiff * 0.16
            : Math.max(0, 0.712 * (1 - (absDiff - 1.8) / 0.65));

        card.dataset.pos = String(Math.max(-2, Math.min(2, Math.round(diff))));
        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(30 - absDiff * 10));
      });

      const nearestIdx = getNearestIdx();
      if (nearestIdx !== lastReportedIdx) {
        lastReportedIdx = nearestIdx;
        const activeCard = cards[nearestIdx];
        if (activeCard) {
          if (arcTitle) arcTitle.textContent = activeCard.dataset.title || "";
          if (arcDesc) arcDesc.textContent = activeCard.dataset.desc || "";
        }

        projectSteps.forEach((step, idx) => {
          step.setAttribute("aria-selected", String(idx === nearestIdx));
        });
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    }

    function tick(now) {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;

      if (targetPos === null) {
        stopLoop();
        return;
      }

      const d = shortestDelta(currentPos, targetPos);
      if (prefersReducedMotion || Math.abs(d) < 0.002) {
        currentPos = targetPos;
        targetPos = null;
        renderArc();
        stopLoop();
        return;
      }

      currentPos = ((currentPos + d * (1 - Math.exp(-7 * dt))) % total + total) % total;
      renderArc();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafId || targetPos === null) return;
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }

    function stopAuto(permanent) {
      if (permanent) userStopped = true;
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAuto() {
      if (prefersReducedMotion || userStopped || !isInView || document.hidden || autoTimer || total < 2) {
        return;
      }
      autoTimer = setInterval(() => {
        goTo(getNearestIdx() - 1, false);
      }, AUTO_MS);
    }

    function goTo(idx, fromUser) {
      if (!total) return;
      if (fromUser) stopAuto(true);
      targetPos = ((idx % total) + total) % total;
      if (prefersReducedMotion) {
        currentPos = targetPos;
        targetPos = null;
        renderArc();
        stopLoop();
      } else {
        startLoop();
      }
    }

    function setActive(idx) {
      goTo(idx, true);
    }

    cards.forEach((card, idx) => {
      card.addEventListener("click", () => {
        if (didDrag) {
          didDrag = false;
          return;
        }
        if (idx !== getNearestIdx()) setActive(idx);
      });
    });

    projectSteps.forEach((step) => {
      step.addEventListener("click", () => {
        setActive(Number(step.dataset.slide || 0));
      });
    });

    arcStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActive(getNearestIdx() - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActive(getNearestIdx() + 1);
      }
    });

    projectsSection?.addEventListener("pointerdown", () => stopAuto(true), { passive: true });

    // Touch swipe & mouse drag without blocking vertical scroll
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swiping = false;
    let didDrag = false;

    arcStage.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        swiping = true;
        didDrag = false;
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerup",
      (e) => {
        if (!swiping) return;
        swiping = false;
        const dx = e.clientX - swipeStartX;
        const dy = e.clientY - swipeStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
          didDrag = true;
          const baseIdx = getNearestIdx();
          setActive(dx < 0 ? baseIdx + 1 : baseIdx - 1);
        }
      },
      { passive: true }
    );

    window.addEventListener("pointercancel", () => {
      swiping = false;
    });

    window.addEventListener("resize", () => renderArc(), { passive: true });
    renderArc();

    const observeTarget = projectsSection || arcStage;
    if ("IntersectionObserver" in window && observeTarget) {
      const autoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            if (isInView) {
              startAuto();
            } else {
              stopAuto(false);
            }
          });
        },
        { threshold: 0.25 }
      );
      autoObserver.observe(observeTarget);
    } else {
      isInView = true;
      startAuto();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopAuto(false);
      } else {
        startAuto();
      }
    });
  }

})();
