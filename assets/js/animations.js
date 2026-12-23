/**
 * Scroll & pointer animations. Load after main.js (cards are rendered there).
 *
 * Markup API:
 *   data-reveal="up|down|left|right|zoom|fade"  animate in when scrolled into view
 *   .reveal                                      same as data-reveal="up"
 *   data-intro                                   animate in on page load, in DOM order
 *   data-count="15" data-suffix="+"              count up from 0 when visible
 *   data-parallax-scope                          container whose .figure follows the pointer
 *   data-magnetic                                button that leans toward the pointer
 *   a[href="#id"]                                  scrolls smoothly to the section (JS, not CSS)
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const REVEAL_SELECTOR = "[data-reveal], .reveal";
  const STAGGER_MS = 110;
  const MAX_STAGGER_MS = 660;

  /* ---------- 1. Scroll reveal, one by one (replays both ways) ---------- */
  function initReveal() {
    const items = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
    // Reduced motion still fades items in one by one; CSS removes the movement.
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => {
        el.classList.add("is-visible");
        el.dispatchEvent(new CustomEvent("reveal:show", { detail: { delay: 0 } }));
      });
      return;
    }

    const timers = new WeakMap();

    function show(el, delay) {
      window.clearTimeout(timers.get(el));
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.classList.add("is-visible");
      el.dispatchEvent(new CustomEvent("reveal:show", { detail: { delay } }));
      // Drop the delay afterwards so hover transitions are not slowed down.
      timers.set(el, window.setTimeout(() => el.style.removeProperty("--reveal-delay"), delay + 900));
    }

    function hide(el, exitedAbove) {
      window.clearTimeout(timers.get(el));
      el.style.removeProperty("--reveal-delay");
      el.classList.remove("is-visible");
      el.dispatchEvent(new CustomEvent("reveal:hide"));
      // Next time it comes back from the side it left: from above when scrolling up.
      if (exitedAbove) el.dataset.from = "top";
      else delete el.dataset.from;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Items entering together are revealed in reading order, each a little later.
        // When scrolling up, the order is reversed so the nearest item comes first.
        const entering = entries.filter((e) => e.isIntersecting && e.intersectionRatio >= 0.15);
        const fromTop = entering.some((e) => e.target.dataset.from === "top");
        entering
          .map((e) => e.target)
          .sort((a, b) => {
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            const order = Math.abs(ra.top - rb.top) > 24 ? ra.top - rb.top : ra.left - rb.left;
            return fromTop ? -order : order;
          })
          .forEach((el, i) => show(el, Math.min(i * STAGGER_MS, MAX_STAGGER_MS)));

        // Hide only once an item is completely off screen, so nothing flickers at the edges.
        entries
          .filter((e) => !e.isIntersecting && e.target.classList.contains("is-visible"))
          .forEach((e) => hide(e.target, e.boundingClientRect.bottom <= (e.rootBounds ? e.rootBounds.top : 0)));
      },
      { threshold: [0, 0.15] }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- 2. Hero intro on load ---------- */
  function initIntro() {
    const items = document.querySelectorAll("[data-intro]");
    items.forEach((el, i) => el.style.setProperty("--intro-delay", `${150 + i * 120}ms`));
    // Next frame, so the initial hidden state is painted first.
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-loaded")));
  }

  /* ---------- 3. Count-up numbers (replay every time they come into view) ---------- */
  const countRuns = new WeakMap();

  function setCount(el, value) {
    el.textContent = `${value}${el.dataset.suffix || ""}`;
  }

  function animateCount(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    // Counting is not movement, so it also runs with reduced motion.
    const duration = 1400;
    const start = performance.now();
    const run = {};
    countRuns.set(el, run);
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      if (countRuns.get(el) !== run) return; // a newer run (or a reset) took over
      const progress = Math.min((now - start) / duration, 1);
      setCount(el, Math.round(target * easeOut(progress)));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initCounters() {
    const counters = document.querySelectorAll("[data-count]");
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            if (!el.dataset.counted) {
              el.dataset.counted = "true";
              animateCount(el);
            }
          } else if (!entry.isIntersecting) {
            delete el.dataset.counted;
            countRuns.delete(el);
            setCount(el, 0);
          }
        });
      },
      { threshold: [0, 0.6] }
    );
    counters.forEach((el) => {
      setCount(el, 0);
      observer.observe(el);
    });
  }

  /* ---------- 3b. Skill bars: bar and percentage fill together, card by card ---------- */
  function initSkillBars() {
    const BAR_DURATION_MS = 1300;
    const START_AFTER_MS = 250; // let the card fade in first
    const GAP_MS = 220; // each bar starts at least this long after the previous one
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const runs = new WeakMap();
    let nextSlot = 0; // earliest start time for the next bar, so bars fill one by one

    function render(card, value) {
      const fill = card.querySelector(".bar__fill");
      const label = card.querySelector(".skill__percent");
      if (fill) fill.style.width = `${value}%`;
      if (label) label.textContent = `${Math.round(value)}%`;
    }

    function play(card) {
      const target = Number(card.dataset.level);
      if (!Number.isFinite(target)) return;
      const run = {};
      runs.set(card, run);
      render(card, 0);

      const startAt = Math.max(performance.now() + START_AFTER_MS, nextSlot);
      nextSlot = startAt + GAP_MS;
      function frame(now) {
        if (runs.get(card) !== run) return; // hidden again or restarted
        const t = Math.min(Math.max((now - startAt) / BAR_DURATION_MS, 0), 1);
        // One eased value drives both the bar width and the number, so they stay in step.
        render(card, target * easeOutCubic(t));
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    document.querySelectorAll(".skill[data-level]").forEach((card) => {
      render(card, 0);
      card.addEventListener("reveal:show", () => play(card));
      card.addEventListener("reveal:hide", () => {
        runs.delete(card);
        render(card, 0);
      });
    });
  }

  /* ---------- 4. Scroll progress bar ---------- */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    let ticking = false;

    function update() {
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${progress})`;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- 5. 3D tilt + spotlight on cards ---------- */
  function initTilt() {
    const MAX_DEG = 6;
    document.querySelectorAll(".skill, .project, .stat").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width; // 0..1
        const y = (e.clientY - rect.top) / rect.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--ry", `${(x - 0.5) * MAX_DEG * 2}deg`);
        card.style.setProperty("--rx", `${(0.5 - y) * MAX_DEG * 2}deg`);
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- 6. Character parallax following the pointer ---------- */
  function initCharacterTracking() {
    const clamp = (v) => Math.max(-1, Math.min(1, v));

    document.querySelectorAll("[data-parallax-scope]").forEach((scope) => {
      const figure = scope.querySelector(".figure");
      if (!figure) return;
      let frame = 0;

      function reset() {
        cancelAnimationFrame(frame);
        figure.classList.remove("is-tracking");
        figure.style.setProperty("--px", "0");
        figure.style.setProperty("--py", "0");
        figure.style.setProperty("--near", "0");
      }

      scope.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          // Direction from the character's centre to the cursor: -1..1 on each axis.
          const rect = figure.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          // 1 when the cursor is on the character, fading to 0 further away.
          const near = Math.max(0, 1 - Math.hypot(dx, dy) / 1.6);
          figure.classList.add("is-tracking");
          figure.style.setProperty("--px", clamp(dx).toFixed(3));
          figure.style.setProperty("--py", clamp(dy).toFixed(3));
          figure.style.setProperty("--near", near.toFixed(3));
        });
      });
      scope.addEventListener("pointerleave", reset);
    });
  }

  /* ---------- 6b. Tech badges pop out and lean toward the cursor ---------- */
  function initBadgeHover() {
    const PULL = 0.35;
    const LIFT_PX = 6;
    document.querySelectorAll(".float-badge").forEach((badge) => {
      badge.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = badge.getBoundingClientRect();
        const bx = (e.clientX - (rect.left + rect.width / 2)) * PULL;
        const by = (e.clientY - (rect.top + rect.height / 2)) * PULL - LIFT_PX;
        badge.style.setProperty("--bx", `${bx.toFixed(1)}px`);
        badge.style.setProperty("--by", `${by.toFixed(1)}px`);
      });
      badge.addEventListener("pointerleave", () => {
        badge.style.setProperty("--bx", "0px");
        badge.style.setProperty("--by", "0px");
      });
    });
  }

  /* ---------- 7. Magnetic buttons ---------- */
  function initMagnetic() {
    const STRENGTH = 0.25;
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * STRENGTH;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * STRENGTH;
        btn.style.translate = `${dx}px ${dy}px`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.translate = "";
      });
    });
  }

  /* ---------- 8. Smooth scroll for in-page links (navbar, buttons, footer) ---------- */
  function initSmoothScroll() {
    const nav = document.querySelector(".nav");
    let frame = 0;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function headerOffset() {
      // Sticky pill navbar height + its top gap + breathing room.
      return nav ? nav.getBoundingClientRect().height + 40 : 0;
    }

    function stop() {
      cancelAnimationFrame(frame);
    }

    function scrollToY(targetY) {
      stop();
      const startY = window.scrollY;
      const distance = targetY - startY;
      if (Math.abs(distance) < 2) return;
      // Longer jumps take a bit longer, within sensible bounds.
      const duration = Math.min(1300, Math.max(550, Math.abs(distance) * 0.45));
      const start = performance.now();

      function step(now) {
        const t = Math.min((now - start) / duration, 1);
        window.scrollTo(0, startY + distance * easeInOutCubic(t));
        if (t < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }

    function scrollToSection(target) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = target.id === "home" ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset();
      scrollToY(Math.min(Math.max(0, y), max));
    }

    // The user takes over as soon as they scroll themselves.
    ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, stop, { passive: true }));

    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      e.preventDefault();
      scrollToSection(target);

      if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
      // Move keyboard focus to the section without jumping.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });

    // Scroll restoration is manual (see index.html), so back/forward scrolls to the section here.
    window.addEventListener("popstate", () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)) || "home");
      if (target) scrollToSection(target);
    });
  }

  /* ---------- Boot ---------- */
  initSkillBars(); // listens for reveal events, so it must be set up before initReveal
  initReveal();
  initIntro();
  initCounters();
  initScrollProgress();
  initSmoothScroll();

  // Pointer effects only move while the visitor moves the mouse themselves, so they
  // stay on even with "reduce motion"; self-running animations respect that setting.
  if (finePointer) {
    initTilt();
    initCharacterTracking();
    initBadgeHover();
    initMagnetic();
  }
})();
