(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  const GITHUB_SVG =
    '<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-github"></use></svg>';

  /** Small DOM helper: el("div", { class: "x" }, child1, "text") */
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (key === "html") node.innerHTML = value; // only used for static trusted markup
      else if (key === "style") node.style.cssText = value;
      else node.setAttribute(key, value);
    });
    children.flat().forEach((child) => {
      if (child === null || child === undefined) return;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function isExternal(url) {
    return /^https?:\/\//.test(url);
  }

  function linkAttrs(url) {
    return isExternal(url) ? { href: url, target: "_blank", rel: "noopener noreferrer" } : { href: url };
  }

  /* ---------- Render: profile links ---------- */
  function applyProfile() {
    if (!data || !data.profile) return;
    const { profile } = data;
    const map = {
      github: profile.github,
      linkedin: profile.linkedin,
      instagram: profile.instagram,
      cv: profile.cvUrl,
    };
    document.querySelectorAll("[data-link]").forEach((a) => {
      const url = map[a.dataset.link];
      if (!url) return;
      Object.entries(linkAttrs(url)).forEach(([k, v]) => a.setAttribute(k, v));
    });
  }

  /* ---------- Render: skills ---------- */
  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    if (!grid || !data) return;
    data.skills.forEach((skill) => {
      const level = Math.max(0, Math.min(100, Number(skill.level) || 0));
      const tint = skill.accent === "sky" ? "tint-sky" : "tint-orange";
      grid.append(
        el(
          "article",
          { class: "card skill reveal", "data-level": level },
          el(
            "header",
            { class: "skill__head" },
            el("div", { class: `skill__icon ${tint}` }, el("span", { class: "icon", "aria-hidden": "true" }, skill.icon)),
            el("h3", { class: "skill__name" }, skill.name)
          ),
          el(
            "div",
            { class: "skill__meter" },
            el(
              "div",
              { class: "skill__row" },
              el("span", { class: "label-sm" }, "Proficiency"),
              el("span", { class: "mono skill__percent" }, `${level}%`)
            ),
            el(
              "div",
              {
                class: "bar",
                role: "progressbar",
                "aria-label": `${skill.name} proficiency`,
                "aria-valuenow": level,
                "aria-valuemin": 0,
                "aria-valuemax": 100,
              },
              el("div", { class: "bar__fill", style: `--level:${level / 100}` })
            )
          )
        )
      );
    });
  }

  /* ---------- Render: projects ---------- */
  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid || !data) return;
    data.projects.forEach((project) => {
      const tags = project.tags.map((tag, i) =>
        el("span", { class: `tag ${i % 2 === 0 ? "tag--orange" : "tag--sky"}` }, tag)
      );
      const codeBtn = el("a", { ...linkAttrs(project.codeUrl), class: "btn btn--secondary btn--rect" });
      codeBtn.innerHTML = GITHUB_SVG;
      codeBtn.append(el("span", {}, "Code"));
      const demoBtn = project.demoUrl
        ? el("a", { ...linkAttrs(project.demoUrl), class: "btn btn--primary btn--rect" }, "Live Demo")
        : null;

      grid.append(
        el(
          "article",
          { class: "card project reveal" },
          el(
            "div",
            { class: "project__thumb" },
            el("img", { src: project.image, alt: `${project.title} preview`, loading: "lazy", decoding: "async" })
          ),
          el(
            "div",
            { class: "project__body" },
            el(
              "header",
              {},
              el("h3", { class: "project__title" }, project.title),
              el("p", { class: "project__desc" }, project.description)
            ),
            el("div", { class: "tags" }, tags),
            el(
              "footer",
              { class: "project__actions" },
              codeBtn,
              demoBtn
            )
          )
        )
      );
    });
  }

  /* ---------- Theme toggle ---------- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    const icon = btn && btn.querySelector(".icon");
    const root = document.documentElement;

    function apply(theme) {
      root.setAttribute("data-theme", theme);
      if (icon) icon.textContent = theme === "light" ? "dark_mode" : "light_mode";
      if (btn) btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }

    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (err) {
      console.warn("Theme preference unavailable:", err);
    }
    apply(saved === "light" ? "light" : "dark");

    if (!btn) return;
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try {
        localStorage.setItem("theme", next);
      } catch (err) {
        console.warn("Could not save theme preference:", err);
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const btn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;
    const icon = btn.querySelector(".icon");

    function setOpen(open) {
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      if (icon) icon.textContent = open ? "close" : "menu";
    }

    btn.addEventListener("click", () => setOpen(drawer.hidden));
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.hidden) setOpen(false);
    });
    window.matchMedia("(min-width: 768px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  function initScrollSpy() {
    const links = document.querySelectorAll(".nav__link[href^='#']");
    const sections = document.querySelectorAll("main section[id]");
    if (!("IntersectionObserver" in window) || !sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");
    if (!form || !feedback) return;

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const rules = {
      firstName: (v) => (v.length >= 2 ? "" : "Please enter your first name."),
      lastName: (v) => (v.length >= 1 ? "" : "Please enter your last name."),
      email: (v) => (EMAIL_RE.test(v) ? "" : "Please enter a valid email address."),
      subject: (v) => (v.length >= 3 ? "" : "Please add a subject."),
      message: (v) => (v.length >= 10 ? "" : "Message should be at least 10 characters."),
    };

    function showError(field, message) {
      const wrap = field.closest(".field");
      let error = wrap.querySelector(".field__error");
      wrap.classList.toggle("has-error", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (!message) {
        if (error) error.remove();
        return;
      }
      if (!error) {
        error = el("span", { class: "field__error", id: `${field.name}-error` });
        wrap.append(error);
        field.setAttribute("aria-describedby", error.id);
      }
      error.textContent = message;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const values = {};
      let firstInvalid = null;

      Object.keys(rules).forEach((name) => {
        const field = form.elements[name];
        const value = field.value.trim();
        const message = rules[name](value);
        values[name] = value;
        showError(field, message);
        if (message && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        feedback.hidden = true;
        return;
      }

      // No backend: open the visitor's mail client with the message pre-filled.
      const to = (data && data.profile && data.profile.email) || "";
      const body = `${values.message}\n\n— ${values.firstName} ${values.lastName} (${values.email})`;
      const href = `mailto:${to}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = href;

      feedback.hidden = false;
      form.reset();
    });
  }

  /* ---------- Missing image fallback ---------- */
  const FIGURE_FALLBACK = "assets/img/characters/pose-1.png";

  function handleImageError(img) {
    if (img.closest(".project__thumb")) {
      img.closest(".project__thumb").classList.add("is-missing");
      img.remove();
      return;
    }
    if (img.closest(".figure") && !img.src.endsWith(FIGURE_FALLBACK)) {
      console.warn(`Image not found, using fallback: ${img.getAttribute("src")}`);
      img.src = FIGURE_FALLBACK;
    }
  }

  // Image error events do not bubble, so listen in the capture phase.
  document.addEventListener(
    "error",
    (e) => {
      if (e.target instanceof HTMLImageElement) handleImageError(e.target);
    },
    true
  );
  // Images that already failed before this script ran.
  document.querySelectorAll("img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("loading") !== "lazy") handleImageError(img);
  });

  /* ---------- Boot ---------- */
  initTheme();
  applyProfile();
  renderSkills();
  renderProjects();
  initMobileMenu();
  initScrollSpy();
  initContactForm();

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
