(function () {
  "use strict";

  const STORAGE_KEY = "graphic_portfolio_saved_projects_v1";
  const PIXEL_CURSOR_KEY = "graphic_portfolio_pixel_cursor_v1";
  const SHUTTER_KEY = "graphic_portfolio_shutter_v1";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const content = window.PORTFOLIO_CONTENT;
  if (!content) {
    return;
  }

  const state = {
    filter: "all", // "all" | "saved"
    savedIds: new Set(),
    drawerOpen: false,
    mobileMenuOpen: false,
    pixelTrailEnabled: false,
    lastFocused: null,
    copyTimer: null,
  };

  /* ------------------------------------------------------------------------
   * DOM Helpers
   * --------------------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const el = $(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    }
    return el;
  }

  function createBookmarkIcon(filled) {
    const svg = createSvgEl("svg", {
      viewBox: "0 0 20 20",
      width: "15",
      height: "15",
      "aria-hidden": "true",
      focusable: "false",
    });
    const path = createSvgEl("path", {
      d: "M4 2.5h12v15l-6-4-6 4v-15z",
      fill: filled ? "currentColor" : "none",
      stroke: "currentColor",
      "stroke-width": "1.75",
      "stroke-linejoin": "miter",
    });
    svg.appendChild(path);
    return svg;
  }

  function isSafeHttpOrRelativeUrl(value) {
    if (typeof value !== "string") return false;
    const trimmed = value.trim();
    if (!trimmed || trimmed.includes("[") || trimmed.includes("]")) return false;
    return (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("./") ||
      trimmed.startsWith("/")
    );
  }

  function isRealEmail(value) {
    if (typeof value !== "string") return false;
    const trimmed = value.trim();
    if (!trimmed || trimmed.includes("[") || trimmed.includes("]")) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  }

  function announce(message) {
    const region = $("live-status");
    if (!region) return;
    region.textContent = "";
    window.requestAnimationFrame(() => {
      region.textContent = message;
    });
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* ------------------------------------------------------------------------
   * Local Storage Persistence
   * --------------------------------------------------------------------- */
  function loadSavedIds() {
    const validIds = new Set(content.work.projects.map((p) => p.id));
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter((id) => typeof id === "string" && validIds.has(id)));
    } catch {
      return new Set();
    }
  }

  function persistSavedIds() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.savedIds)));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully.
    }
  }

  /* ------------------------------------------------------------------------
   * Geometric Placeholder Graphics (No External Imagery)
   * --------------------------------------------------------------------- */
  function createPlaceholderGraphic(variant) {
    const svg = createSvgEl("svg", {
      viewBox: "0 0 640 400",
      preserveAspectRatio: "xMidYMid slice",
      "aria-hidden": "true",
      focusable: "false",
    });

    if (variant === "dark-bars") {
      svg.appendChild(createSvgEl("rect", { width: 640, height: 400, fill: "#111111" }));
      const bars = [
        { x: 64, y: 60, w: 96, h: 280, fill: "#FF4D00" },
        { x: 192, y: 120, w: 96, h: 220, fill: "#F6F4EF" },
        { x: 320, y: 60, w: 96, h: 140, fill: "#0038FF" },
        { x: 320, y: 232, w: 96, h: 108, fill: "#F6F4EF" },
        { x: 448, y: 160, w: 128, h: 180, fill: "#FF4D00" },
        { x: 448, y: 60, w: 128, h: 68, fill: "none", stroke: "#F6F4EF", "stroke-width": 2 },
      ];
      bars.forEach((b) => svg.appendChild(createSvgEl("rect", Object.assign({ class: "pop-svg-block" }, b))));
      return svg;
    }

    if (variant === "blue-pixels") {
      svg.appendChild(createSvgEl("rect", { width: 640, height: 400, fill: "#0038FF" }));
      for (let x = 80; x < 640; x += 80) {
        svg.appendChild(
          createSvgEl("line", {
            x1: x,
            y1: 0,
            x2: x,
            y2: 400,
            stroke: "#F6F4EF",
            "stroke-opacity": 0.22,
          })
        );
      }
      for (let y = 80; y < 400; y += 80) {
        svg.appendChild(
          createSvgEl("line", {
            x1: 0,
            y1: y,
            x2: 640,
            y2: y,
            stroke: "#F6F4EF",
            "stroke-opacity": 0.22,
          })
        );
      }
      const blocks = [
        { x: 80, y: 80, w: 80, h: 80, fill: "#F6F4EF" },
        { x: 240, y: 80, w: 160, h: 80, fill: "#111111" },
        { x: 480, y: 80, w: 80, h: 160, fill: "#FF4D00" },
        { x: 160, y: 160, w: 80, h: 80, fill: "#FF4D00" },
        { x: 320, y: 240, w: 160, h: 80, fill: "#F6F4EF" },
        { x: 160, y: 240, w: 80, h: 80, fill: "#111111" },
      ];
      blocks.forEach((b) => svg.appendChild(createSvgEl("rect", Object.assign({ class: "pop-svg-block" }, b))));
      return svg;
    }

    if (variant === "orange-steps") {
      svg.appendChild(createSvgEl("rect", { width: 640, height: 400, fill: "#FF4D00" }));
      const steps = [
        { x: 60, y: 50, w: 520, h: 300, fill: "none", stroke: "#111111", "stroke-width": 2 },
        { x: 120, y: 90, w: 400, h: 220, fill: "#111111" },
        { x: 180, y: 130, w: 280, h: 140, fill: "#F6F4EF" },
        { x: 240, y: 170, w: 160, h: 60, fill: "#0038FF" },
      ];
      steps.forEach((s) => svg.appendChild(createSvgEl("rect", Object.assign({ class: "pop-svg-block" }, s))));
      svg.appendChild(createSvgEl("rect", { class: "pop-svg-block", x: 480, y: 70, w: 24, h: 24, fill: "#F6F4EF" }));
      return svg;
    }

    // Default: "blue-grid"
    svg.appendChild(createSvgEl("rect", { width: 640, height: 400, fill: "#ECE9E1" }));
    for (let x = 64; x < 640; x += 64) {
      svg.appendChild(
        createSvgEl("line", {
          x1: x,
          y1: 0,
          x2: x,
          y2: 400,
          stroke: "#111111",
          "stroke-opacity": 0.16,
        })
      );
    }
    for (let y = 64; y < 400; y += 64) {
      svg.appendChild(
        createSvgEl("line", {
          x1: 0,
          y1: y,
          x2: 640,
          y2: y,
          stroke: "#111111",
          "stroke-opacity": 0.16,
        })
      );
    }
    svg.appendChild(createSvgEl("rect", { class: "pop-svg-block", x: 64, y: 64, w: 256, h: 192, fill: "#0038FF" }));
    svg.appendChild(createSvgEl("rect", { class: "pop-svg-block", x: 320, y: 64, w: 128, h: 128, fill: "#111111" }));
    svg.appendChild(createSvgEl("rect", { class: "pop-svg-block", x: 448, y: 192, w: 128, h: 128, fill: "#FF4D00" }));
    svg.appendChild(
      createSvgEl("rect", {
        class: "pop-svg-block",
        x: 320,
        y: 192,
        w: 128,
        h: 128,
        fill: "#F6F4EF",
        stroke: "#111111",
        "stroke-width": 2,
      })
    );
    svg.appendChild(createSvgEl("circle", { class: "pop-svg-block", cx: 192, cy: 160, r: 44, fill: "#F6F4EF" }));
    svg.appendChild(createSvgEl("rect", { class: "pop-svg-block", x: 180, y: 148, w: 24, h: 24, fill: "#FF4D00" }));
    return svg;
  }

  /* ------------------------------------------------------------------------
   * Render Static Sections from content.js
   * --------------------------------------------------------------------- */
  function renderMetaAndIdentity() {
    document.title = content.meta.pageTitle;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", content.meta.pageDescription);

    document.querySelectorAll('[data-bind="name"]').forEach((el) => {
      el.textContent = content.identity.name;
    });

    setText("hero-label", content.identity.heroLabel);
    setText("hero-role", content.identity.role);
    setText("hero-specialties", content.identity.specialties);
    setText("hero-bio", content.identity.shortBio);
    setText("hero-primary-cta", content.identity.primaryCta);
    setText("hero-secondary-cta", content.identity.secondaryCta);

    setText("spec-role", content.identity.role);
    setText("spec-specialties", content.identity.specialties);
    setText("spec-availability", content.identity.availability);

    const heroGraphic = $("hero-graphic");
    if (heroGraphic && isSafeHttpOrRelativeUrl(content.identity.portrait)) {
      const frame = createEl("div", "hero-portrait-frame pop-image");
      const img = document.createElement("img");
      img.className = "hero-portrait";
      img.src = content.identity.portrait.trim();
      img.alt = content.identity.portraitAlt || `Portrait of ${content.identity.name}`;
      img.width = 1024;
      img.height = 1024;
      const overlay = createEl("canvas", "portrait-pop-canvas");
      overlay.setAttribute("aria-hidden", "true");
      frame.append(img, overlay);
      heroGraphic.classList.add("has-portrait");
      heroGraphic.replaceChildren(frame);
      setupPortraitPixelPop(frame, img, overlay);
    }

    setText("work-heading", content.work.heading);
    setText("work-intro", content.work.intro);

    setText("footer-year", content.meta.year);
    setText("footer-storage-note", content.footer.storageNote);
    setText("footer-back-to-top", content.footer.backToTop);
  }

  function renderAbout() {
    setText("about-heading", content.about.heading);
    setText("about-statement", content.about.statement);
    setText("about-statement-caption", content.about.statementCaption);
    setText("about-bio-heading", content.about.bioHeading);
    setText("about-interests-heading", content.about.interestsHeading);
    setText("about-approach-heading", content.about.approachHeading);

    const bioWrap = $("about-bio-paragraphs");
    if (bioWrap) {
      bioWrap.replaceChildren(
        ...content.about.bioParagraphs.map((text) => createEl("p", "", text))
      );
    }

    const interestsList = $("about-interests-list");
    if (interestsList) {
      interestsList.replaceChildren(
        ...content.about.interests.map((item) => createEl("li", "", item))
      );
    }

    const approachList = $("about-approach-list");
    if (approachList) {
      approachList.replaceChildren(
        ...content.about.approach.map((entry) => {
          const li = createEl("li", "approach-item");
          const step = createEl("span", "approach-step", entry.step);
          const body = createEl("div");
          body.appendChild(createEl("span", "approach-title", entry.title));
          body.appendChild(createEl("p", "approach-detail", entry.detail));
          li.append(step, body);
          return li;
        })
      );
    }
  }

  function renderSkills() {
    setText("skills-heading", content.skills.heading);
    setText("skills-intro", content.skills.intro);

    const grid = $("skills-grid");
    if (!grid) return;

    const cards = content.skills.categories.map((cat) => {
      const card = createEl("article", "skill-card");
      const head = createEl("div", "skill-card-head");
      const code = createEl("span", "skill-code", cat.code);
      code.setAttribute("aria-hidden", "true");
      const title = createEl("h3", "skill-card-title", cat.title);
      head.append(code, title);

      const list = createEl("ul", "skill-list");
      cat.items.forEach((item) => {
        list.appendChild(createEl("li", "", item));
      });

      card.append(head, list);
      return card;
    });

    grid.replaceChildren(...cards);
  }

  function renderContact() {
    setText("contact-heading", content.contact.heading);
    setText("contact-prompt", content.contact.prompt);
    setText("contact-links-heading", content.contact.linksHeading);

    const emailSlot = $("contact-email-slot");
    if (emailSlot) {
      const email = content.contact.email;
      if (isRealEmail(email)) {
        const link = createEl("a", "contact-email-link", email);
        link.href = `mailto:${email.trim()}`;
        emailSlot.replaceChildren(link);
      } else {
        emailSlot.replaceChildren(createEl("span", "contact-email-placeholder", email));
      }
    }

    const linksGrid = $("contact-links-grid");
    if (!linksGrid) return;

    const cards = content.contact.links.map((item) => {
      const hasUrl = isSafeHttpOrRelativeUrl(item.url);
      if (hasUrl) {
        const a = createEl("a", "contact-link-card");
        a.href = item.url.trim();
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.setAttribute("aria-label", `${item.label}: ${item.handle} (opens in new tab)`);

        const top = createEl("div", "contact-link-top");
        top.append(createEl("span", "", item.label), createEl("span", "", "↗"));
        top.lastChild.setAttribute("aria-hidden", "true");

        const handle = createEl("span", "contact-link-handle", item.handle);
        a.append(top, handle);
        return a;
      }

      const box = createEl("div", "contact-link-card is-empty");
      const top = createEl("div", "contact-link-top");
      top.append(
        createEl("span", "", item.label),
        createEl("span", "contact-link-status", "Not set")
      );
      const handle = createEl("span", "contact-link-handle", item.handle);
      box.append(top, handle);
      return box;
    });

    linksGrid.replaceChildren(...cards);
  }

  /* ------------------------------------------------------------------------
   * Render Projects Grid & Saved Drawer
   * --------------------------------------------------------------------- */
  function buildProjectLink(label, url, projectTitle) {
    if (isSafeHttpOrRelativeUrl(url)) {
      const a = createEl("a", "project-link");
      a.href = url.trim();
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", `${label} for ${projectTitle} (opens in new tab)`);
      const text = createEl("span", "", label);
      const arrow = createEl("span", "", "↗");
      arrow.setAttribute("aria-hidden", "true");
      a.append(text, arrow);
      return a;
    }

    const span = createEl("span", "project-link-empty");
    span.append(
      createEl("span", "", label),
      createEl("span", "", "[NOT SET]")
    );
    return span;
  }

  function buildProjectCard(project) {
    const isSaved = state.savedIds.has(project.id);
    const article = createEl("article", isSaved ? "project-card is-saved" : "project-card");
    article.id = `card-${project.id}`;
    article.dataset.projectId = project.id;
    article.tabIndex = -1;

    // Top metadata + save toggle
    const top = createEl("div", "project-card-top");
    const metaTop = createEl("div", "project-meta-top");
    metaTop.append(
      createEl("span", "project-index", project.index),
      createEl("span", "project-type", project.yearOrType)
    );

    const saveBtn = createEl("button", "btn-save");
    saveBtn.type = "button";
    saveBtn.dataset.action = "toggle-save";
    saveBtn.dataset.projectId = project.id;
    saveBtn.setAttribute("aria-pressed", String(isSaved));
    saveBtn.setAttribute(
      "aria-label",
      isSaved
        ? `Remove ${project.title} from saved projects`
        : `Save ${project.title} to revisit later`
    );
    saveBtn.append(createBookmarkIcon(isSaved), createEl("span", "", isSaved ? "Saved" : "Save"));

    top.append(metaTop, saveBtn);

    // Media / labeled placeholder
    const media = createEl("div", "project-media");
    if (isSafeHttpOrRelativeUrl(project.image)) {
      const img = document.createElement("img");
      img.src = project.image.trim();
      img.alt = project.imageAlt || project.title;
      img.loading = "lazy";
      media.appendChild(img);
    } else {
      const placeholder = createEl("div", "project-placeholder");
      placeholder.setAttribute("role", "img");
      placeholder.setAttribute("aria-label", project.imageAlt || `Placeholder for ${project.title}`);
      placeholder.appendChild(createPlaceholderGraphic(project.placeholderVariant));

      const badge = createEl("div", "placeholder-badge");
      badge.append(
        createEl("span", "placeholder-badge-title", project.placeholderLabel || "SCREENSHOT PLACEHOLDER"),
        createEl("span", "placeholder-badge-sub", "Add local image path in content.js")
      );
      placeholder.appendChild(badge);
      media.appendChild(placeholder);
    }

    // Body
    const body = createEl("div", "project-body");
    body.append(
      createEl("h3", "project-title", project.title),
      createEl("p", "project-summary", project.summary)
    );

    const details = createEl("dl", "project-details");

    const roleRow = createEl("div", "project-detail-row");
    roleRow.append(createEl("dt", "", "Role"), createEl("dd", "", project.role));

    const toolsRow = createEl("div", "project-detail-row");
    const toolsDd = createEl("dd");
    const toolList = createEl("ul", "tool-list");
    project.tools.forEach((tool) => {
      toolList.appendChild(createEl("li", "tool-tag", tool));
    });
    toolsDd.appendChild(toolList);
    toolsRow.append(createEl("dt", "", "Tools"), toolsDd);

    details.append(roleRow, toolsRow);
    body.appendChild(details);

    // Footer links
    const footer = createEl("div", "project-footer");
    footer.append(
      buildProjectLink("Live project", project.liveUrl, project.title),
      buildProjectLink("Source code", project.sourceUrl, project.title)
    );

    article.append(top, media, body, footer);
    return article;
  }

  function renderProjects() {
    const grid = $("projects-grid");
    const empty = $("projects-empty");
    if (!grid || !empty) return;

    const allProjects = content.work.projects;
    const visible =
      state.filter === "saved"
        ? allProjects.filter((p) => state.savedIds.has(p.id))
        : allProjects;

    if (visible.length === 0) {
      grid.replaceChildren();
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.replaceChildren(...visible.map(buildProjectCard));
      enhancePopTargets(grid);
    }
  }

  function renderSavedDrawer() {
    const list = $("saved-drawer-list");
    const empty = $("saved-drawer-empty");
    const clearBtn = $("drawer-clear-btn");
    const filterBtn = $("drawer-filter-btn");
    if (!list || !empty || !clearBtn || !filterBtn) return;

    const savedProjects = content.work.projects.filter((p) => state.savedIds.has(p.id));
    setText("drawer-saved-count", String(savedProjects.length));

    if (savedProjects.length === 0) {
      list.replaceChildren();
      empty.hidden = false;
      clearBtn.hidden = true;
      filterBtn.disabled = state.filter !== "saved";
    } else {
      empty.hidden = true;
      clearBtn.hidden = false;
      filterBtn.disabled = false;

      const items = savedProjects.map((project) => {
        const li = createEl("li", "saved-item");

        const head = createEl("div", "saved-item-head");
        head.append(
          createEl("span", "saved-item-index", project.index),
          createEl("span", "saved-item-title", project.title)
        );

        const role = createEl("p", "saved-item-role", project.role);

        const actions = createEl("div", "saved-item-actions");

        const jumpBtn = createEl("button", "btn-mini", "View card");
        jumpBtn.type = "button";
        jumpBtn.dataset.action = "jump-project";
        jumpBtn.dataset.projectId = project.id;

        const removeBtn = createEl("button", "btn-mini btn-mini-remove", "Remove");
        removeBtn.type = "button";
        removeBtn.dataset.action = "remove-saved";
        removeBtn.dataset.projectId = project.id;
        removeBtn.setAttribute("aria-label", `Remove ${project.title} from saved projects`);

        actions.append(jumpBtn, removeBtn);
        li.append(head, role, actions);
        return li;
      });

      list.replaceChildren(...items);
      enhancePopTargets(list);
    }

    filterBtn.textContent =
      state.filter === "saved" ? "Show all projects in grid" : "Filter grid to saved";
  }

  function syncCountsAndControls() {
    const total = content.work.projects.length;
    const saved = state.savedIds.size;

    setText("header-saved-count", String(saved));
    setText("filter-all-count", String(total));
    setText("filter-saved-count", String(saved));

    const openBtn = $("open-saved-btn");
    if (openBtn) {
      openBtn.classList.toggle("has-saved", saved > 0);
      openBtn.setAttribute(
        "aria-label",
        `Open saved projects, ${saved} ${saved === 1 ? "project" : "projects"} saved`
      );
    }

    const filterAll = $("filter-all");
    const filterSaved = $("filter-saved");
    if (filterAll) filterAll.setAttribute("aria-pressed", String(state.filter === "all"));
    if (filterSaved) filterSaved.setAttribute("aria-pressed", String(state.filter === "saved"));
  }

  function syncAllViews() {
    syncCountsAndControls();
    renderProjects();
    renderSavedDrawer();
  }

  /* ------------------------------------------------------------------------
   * Bookmark Actions
   * --------------------------------------------------------------------- */
  function toggleSave(projectId, fromCard) {
    const project = content.work.projects.find((p) => p.id === projectId);
    if (!project) return;

    const wasSaved = state.savedIds.has(projectId);
    if (wasSaved) {
      state.savedIds.delete(projectId);
      announce(`Removed ${project.title} from saved projects. ${state.savedIds.size} saved.`);
    } else {
      state.savedIds.add(projectId);
      announce(`Saved ${project.title}. ${state.savedIds.size} saved.`);
    }

    persistSavedIds();
    syncAllViews();

    if (fromCard) {
      if (state.filter === "saved" && wasSaved) {
        if (state.savedIds.size === 0) {
          const showAll = $("empty-show-all");
          if (showAll) showAll.focus();
        } else {
          const nextBtn = document.querySelector('#projects-grid [data-action="toggle-save"]');
          if (nextBtn) nextBtn.focus();
        }
      } else {
        const updatedBtn = document.querySelector(
          `#projects-grid [data-action="toggle-save"][data-project-id="${CSS.escape(projectId)}"]`
        );
        if (updatedBtn) updatedBtn.focus();
      }
    }
  }

  function clearAllSaved() {
    if (state.savedIds.size === 0) return;
    state.savedIds.clear();
    persistSavedIds();
    syncAllViews();
    announce("Cleared all saved projects.");
    const closeBtn = $("close-saved-btn");
    if (closeBtn && state.drawerOpen) closeBtn.focus();
  }

  /* ------------------------------------------------------------------------
   * Drawer & Mobile Menu Accessibility
   * --------------------------------------------------------------------- */
  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]):not([hidden]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function openDrawer() {
    if (state.drawerOpen) return;
    closeMobileMenu();

    state.lastFocused = document.activeElement;
    state.drawerOpen = true;

    const drawer = $("saved-drawer");
    const backdrop = $("drawer-backdrop");
    const openBtn = $("open-saved-btn");

    if (drawer) drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");

    renderSavedDrawer();

    const closeBtn = $("close-saved-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;

    const drawer = $("saved-drawer");
    const backdrop = $("drawer-backdrop");
    const openBtn = $("open-saved-btn");

    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");

    if (restoreFocus && state.lastFocused && typeof state.lastFocused.focus === "function") {
      state.lastFocused.focus();
    }
    state.lastFocused = null;
  }

  function openMobileMenu() {
    const nav = $("mobile-nav");
    const btn = $("mobile-menu-btn");
    if (!nav || !btn) return;
    state.mobileMenuOpen = true;
    nav.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const label = btn.querySelector(".menu-label");
    if (label) label.textContent = "Close";
  }

  function closeMobileMenu() {
    const nav = $("mobile-nav");
    const btn = $("mobile-menu-btn");
    if (!nav || !btn || !state.mobileMenuOpen) return;
    state.mobileMenuOpen = false;
    nav.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    const label = btn.querySelector(".menu-label");
    if (label) label.textContent = "Menu";
  }

  function jumpToProject(projectId) {
    closeDrawer(false);
    if (state.filter === "saved" && !state.savedIds.has(projectId)) {
      state.filter = "all";
      syncAllViews();
    }
    const card = $(`card-${projectId}`);
    if (card) {
      card.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
      card.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------------
   * Copy Email
   * --------------------------------------------------------------------- */
  async function copyEmail() {
    const email = content.contact.email.trim();
    const btn = $("copy-email-btn");
    if (!email || !btn) return;

    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand("copy");
        document.body.removeChild(temp);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      btn.textContent = "Copied";
      announce(
        isRealEmail(email)
          ? `Copied ${email} to clipboard.`
          : `Copied placeholder ${email}. Update it in content.js.`
      );
      window.clearTimeout(state.copyTimer);
      state.copyTimer = window.setTimeout(() => {
        btn.textContent = "Copy email";
      }, 2000);
    } else {
      announce("Unable to copy automatically. Select the email text to copy it.");
    }
  }

  /* ------------------------------------------------------------------------
   * Cursor Pixel Trail Animation (Orange, Blue, Green, Black)
   * --------------------------------------------------------------------- */
  function setupPixelTrail() {
    const canvas = $("pixel-trail-canvas");
    const toggleBtn = $("pixel-trail-btn");
    const statePill = $("pixel-trail-state");
    if (!canvas || !toggleBtn || !statePill) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COLORS = ["#FF4D00", "#0038FF", "#18A068", "#111111"];
    const SIZES = [8, 10, 12, 16];
    const GRID = 8;
    const MAX_PARTICLES = 140;

    let colorBag = [];
    let particles = [];
    let rafId = null;
    let lastX = null;
    let lastY = null;
    let lastTime = 0;

    function nextColor() {
      if (colorBag.length === 0) {
        colorBag = COLORS.slice();
        for (let i = colorBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = colorBag[i];
          colorBag[i] = colorBag[j];
          colorBag[j] = tmp;
        }
      }
      return colorBag.pop();
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function clearCanvas() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function renderFrame(now) {
      if (!state.pixelTrailEnabled) {
        particles = [];
        clearCanvas();
        rafId = null;
        return;
      }

      const dt = lastTime ? Math.min(now - lastTime, 50) : 16;
      lastTime = now;

      clearCanvas();

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.age / p.life;
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);

        // Stepped retro pixel shrink & opacity for crisp edges
        let scale = 1;
        let alpha = 1;
        if (progress > 0.78) {
          scale = 0.4;
          alpha = 0.45;
        } else if (progress > 0.52) {
          scale = 0.7;
          alpha = 0.8;
        }

        const drawSize = Math.max(4, Math.round(p.size * scale));
        const half = Math.floor(drawSize / 2);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x) - half, Math.round(p.y) - half, drawSize, drawSize);
      }

      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
        lastTime = 0;
      }
    }

    function startLoop() {
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    function spawnAt(clientX, clientY, speed) {
      const count = speed > 42 ? 3 : speed > 22 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const jitterX = (Math.floor(Math.random() * 3) - 1) * GRID;
        const jitterY = (Math.floor(Math.random() * 3) - 1) * GRID;
        const snappedX = Math.round(clientX / GRID) * GRID + jitterX;
        const snappedY = Math.round(clientY / GRID) * GRID + jitterY;
        const size = SIZES[Math.floor(Math.random() * SIZES.length)];
        const angle = Math.random() * Math.PI * 2;
        const drift = 0.15 + Math.random() * 0.45;

        particles.push({
          x: snappedX,
          y: snappedY,
          vx: Math.cos(angle) * drift,
          vy: Math.sin(angle) * drift - 0.15,
          size,
          color: nextColor(),
          age: 0,
          life: 440 + Math.random() * 260,
        });
      }
      startLoop();
    }

    function syncButton() {
      const on = state.pixelTrailEnabled;
      toggleBtn.setAttribute("aria-pressed", String(on));
      toggleBtn.setAttribute(
        "aria-label",
        on
          ? "Disable pixel cursor and pop animations"
          : "Enable pixel cursor and pop animations"
      );
      statePill.textContent = on ? "ON" : "OFF";
    }

    function setEnabled(enabled, persist, shouldAnnounce) {
      state.pixelTrailEnabled = enabled;
      document.documentElement.classList.toggle("pixels-active", enabled);
      document.dispatchEvent(
        new CustomEvent("pixeltrailchange", { detail: { enabled } })
      );
      if (persist) {
        try {
          window.localStorage.setItem(PIXEL_CURSOR_KEY, enabled ? "1" : "0");
        } catch {
          // Ignore storage restrictions.
        }
      }
      if (!enabled) {
        stopLoop();
        particles = [];
        lastX = null;
        lastY = null;
        clearCanvas();
      } else {
        resizeCanvas();
      }
      syncButton();
      if (shouldAnnounce) {
        announce(enabled ? "Pixel cursor animation enabled." : "Pixel cursor animation disabled.");
      }
    }

    // Load saved preference, defaulting to ON unless reduced motion is preferred
    let initial = !prefersReducedMotion();
    try {
      const saved = window.localStorage.getItem(PIXEL_CURSOR_KEY);
      if (saved === "1") initial = true;
      if (saved === "0") initial = false;
    } catch {
      // Ignore storage restrictions.
    }

    resizeCanvas();
    setEnabled(initial, false, false);

    toggleBtn.addEventListener("click", () => {
      setEnabled(!state.pixelTrailEnabled, true, true);
    });

    window.addEventListener(
      "pointermove",
      (event) => {
        if (!state.pixelTrailEnabled || event.pointerType === "touch") return;
        const x = event.clientX;
        const y = event.clientY;
        if (lastX === null || lastY === null) {
          lastX = x;
          lastY = y;
          spawnAt(x, y, 0);
          return;
        }
        const dist = Math.hypot(x - lastX, y - lastY);
        if (dist >= 10) {
          spawnAt(x, y, dist);
          lastX = x;
          lastY = y;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      if (state.pixelTrailEnabled) resizeCanvas();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
        particles = [];
        lastX = null;
        lastY = null;
        clearCanvas();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Interactive Pop-Up Effects (Letters, Blocks, Images & Portrait Pixels)
   * --------------------------------------------------------------------- */
  function splitTextIntoPopChars(el, small) {
    if (!el || el.dataset.popSplit === "1" || el.closest('[aria-hidden="true"]')) return;
    const text = el.textContent;
    if (!text || !text.trim()) return;

    if (!el.hasAttribute("aria-label")) {
      el.setAttribute("aria-label", text.trim());
    }
    el.dataset.popSplit = "1";

    const frag = document.createDocumentFragment();
    const tokens = text.split(/(\s+)/);

    tokens.forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        frag.appendChild(document.createTextNode(token));
        return;
      }
      const word = createEl("span", "pop-word");
      word.setAttribute("aria-hidden", "true");
      for (const ch of token) {
        const span = createEl("span", small ? "pop-char pop-char-sm" : "pop-char", ch);
        word.appendChild(span);
      }
      frag.appendChild(word);
    });

    el.replaceChildren(frag);
  }

  function enhancePopTargets(root) {
    const scope = root || document;

    // Display letters (bold bounce)
    const displayTextSelectors = [
      ".hero-title",
      ".section-title",
      ".project-title",
      ".about-statement",
      ".contact-email-link",
      ".contact-email-placeholder",
      ".skill-card-title",
    ].join(", ");

    // Body / compact letters (snappy smaller bounce)
    const smallTextSelectors = [
      ".eyebrow-role",
      ".hero-specialties #hero-specialties",
      ".meta-kicker",
      ".hero-bio",
      ".section-intro",
      ".project-summary",
      ".bio-paragraphs p",
      ".interests-list li",
      ".approach-title",
      ".approach-detail",
      ".skill-list li",
      ".contact-prompt",
      ".sub-heading",
      ".contact-sub-heading",
    ].join(", ");

    scope.querySelectorAll(displayTextSelectors).forEach((el) => splitTextIntoPopChars(el, false));
    scope.querySelectorAll(smallTextSelectors).forEach((el) => splitTextIntoPopChars(el, true));

    // Large blocks
    const blockSelectors = [
      ".btn",
      ".nav-link",
      ".index-cell",
      ".spec-row",
      ".project-card",
      ".about-statement-card",
      ".skill-card",
      ".contact-link-card",
      ".btn-saved-toggle",
      ".btn-pixel-toggle",
      ".btn-menu-toggle",
      ".saved-item",
      ".project-link",
      ".filter-btn",
      ".footer-top-link",
    ].join(", ");

    // Small badge/chip blocks
    const smallBlockSelectors = [
      ".section-num",
      ".eyebrow-tag",
      ".project-index",
      ".tool-tag",
      ".placeholder-badge",
      ".btn-save",
      ".skill-code",
      ".statement-corner",
      ".count-pill",
      ".state-pill",
      ".btn-mini",
      ".brand-mark",
      ".swatch-btn",
      ".btn-clear-canvas",
    ].join(", ");

    scope.querySelectorAll(blockSelectors).forEach((el) => el.classList.add("pop-block"));
    scope.querySelectorAll(smallBlockSelectors).forEach((el) => el.classList.add("pop-block-sm"));
    scope.querySelectorAll(".project-media").forEach((el) => el.classList.add("pop-image"));

    // Brand mark tiny pixel squares
    scope.querySelectorAll(".brand-mark svg rect").forEach((el) => {
      el.classList.add("pop-svg-block");
    });

    // Fallback hero SVG foreground shapes (skip full-bleed background rect)
    scope.querySelectorAll(".hero-svg rect, .hero-svg circle").forEach((el) => {
      if (el.getAttribute("width") === "400" && el.getAttribute("height") === "320") return;
      el.classList.add("pop-svg-block");
    });
  }

  function setupPopDelegation() {
    const cooldowns = new WeakMap();
    let colorIdx = 0;

    const LIGHT_COLORS = ["#FF4D00", "#0038FF", "#18A068"];
    const DARK_COLORS = ["#FF4D00", "#18A068", "#F6F4EF"];
    const ORANGE_COLORS = ["#F6F4EF", "#111111", "#0038FF"];
    const BLUE_COLORS = ["#FF4D00", "#18A068", "#F6F4EF"];

    function getPopStyle(el) {
      if (el.closest(".about-statement-card") || el.classList.contains("btn-primary")) {
        return {
          color: BLUE_COLORS[colorIdx++ % BLUE_COLORS.length],
          shadow: "#111111",
        };
      }
      if (el.closest(".section-contact") || el.closest(".hero-specs")) {
        return {
          color: ORANGE_COLORS[colorIdx++ % ORANGE_COLORS.length],
          shadow: "#111111",
        };
      }
      if (
        el.closest(".section-about") ||
        el.closest(".index-strip") ||
        el.closest(".site-footer") ||
        el.closest(".mobile-nav")
      ) {
        return {
          color: DARK_COLORS[colorIdx++ % DARK_COLORS.length],
          shadow: "#FF4D00",
        };
      }
      return {
        color: LIGHT_COLORS[colorIdx++ % LIGHT_COLORS.length],
        shadow: "#111111",
      };
    }

    function triggerPop(el, isChar, cooldownMs) {
      if (!el) return;
      const now = performance.now();
      const prev = cooldowns.get(el) || 0;
      if (now - prev < cooldownMs) return;
      cooldowns.set(el, now);

      const { color, shadow } = getPopStyle(el);
      if (isChar) {
        el.style.setProperty("--pop-color", color);
      } else {
        el.style.setProperty("--pop-shadow", shadow);
      }

      el.classList.remove("is-popped");
      void el.offsetWidth; // restart keyframe cleanly
      el.classList.add("is-popped");

      const cleanup = () => {
        el.classList.remove("is-popped");
        el.style.removeProperty("--pop-color");
        el.style.removeProperty("--pop-shadow");
      };

      const timer = window.setTimeout(cleanup, cooldownMs + 120);
      el.addEventListener(
        "animationend",
        () => {
          window.clearTimeout(timer);
          cleanup();
        },
        { once: true }
      );
    }

    document.addEventListener(
      "pointerover",
      (event) => {
        if (!state.pixelTrailEnabled || event.pointerType === "touch") return;
        const target = event.target;
        if (!(target instanceof Element)) return;

        // 1. Individual letter
        const charEl = target.closest(".pop-char");
        if (charEl) {
          triggerPop(charEl, true, 300);
        }

        // 2. Individual SVG geometric shape inside placeholders / brand mark
        const svgEl = target.closest(".pop-svg-block");
        if (svgEl) {
          triggerPop(svgEl, false, 280);
        }

        // 3. Small chip/badge block (only when freshly entering it)
        const smBlock = target.closest(".pop-block-sm");
        if (smBlock && (!event.relatedTarget || !smBlock.contains(event.relatedTarget))) {
          triggerPop(smBlock, false, 280);
        }

        // 4. Image frame (only when freshly entering it)
        const imgEl = target.closest(".pop-image");
        if (imgEl && (!event.relatedTarget || !imgEl.contains(event.relatedTarget))) {
          triggerPop(imgEl, false, 360);
        }

        // 5. Larger card/button/row block (only when freshly entering it)
        const blockEl = target.closest(".pop-block");
        if (blockEl && (!event.relatedTarget || !blockEl.contains(event.relatedTarget))) {
          triggerPop(blockEl, false, 340);
        }
      },
      { passive: true }
    );
  }

  function setupPortraitPixelPop(frame, img, overlay) {
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    const GRID = 32;
    const FALLBACK_COLORS = ["#0038FF", "#18A068", "#111111", "#FFFFFF"];
    let gridColors = null;
    const active = new Map(); // key "x,y" -> { gx, gy, age, life, color }
    let rafId = null;
    let lastCell = "";
    let lastTime = 0;

    function sampleImage() {
      try {
        const off = document.createElement("canvas");
        off.width = GRID;
        off.height = GRID;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.imageSmoothingEnabled = false;
        octx.drawImage(img, 0, 0, GRID, GRID);
        const data = octx.getImageData(0, 0, GRID, GRID).data;
        const arr = new Array(GRID * GRID);
        for (let i = 0; i < GRID * GRID; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          arr[i] = `rgb(${r}, ${g}, ${b})`;
        }
        gridColors = arr;
      } catch {
        // Fallback cleanly if local file:// taints canvas
        gridColors = null;
      }
    }

    if (img.complete && img.naturalWidth > 0) {
      sampleImage();
    } else {
      img.addEventListener("load", sampleImage, { once: true });
    }

    function getDrawMetrics() {
      const rect = frame.getBoundingClientRect();
      const natW = img.naturalWidth || 1024;
      const natH = img.naturalHeight || 1024;
      const scale = Math.min(rect.width / natW, rect.height / natH);
      const drawW = natW * scale;
      const drawH = natH * scale;
      const offsetX = (rect.width - drawW) / 2;
      const offsetY = rect.height - drawH; // object-position: center bottom
      return { rect, drawW, drawH, offsetX, offsetY, cellW: drawW / GRID, cellH: drawH / GRID };
    }

    function resizeOverlay() {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (overlay.width !== w || overlay.height !== h) {
        overlay.width = w;
        overlay.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return rect;
    }

    function clearOverlay() {
      const rect = frame.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width + 2, rect.height + 2);
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function isDarkColor(colorStr) {
      const m = colorStr.match(/\d+/g);
      if (!m || m.length < 3) return false;
      return Number(m[0]) < 45 && Number(m[1]) < 45 && Number(m[2]) < 45;
    }

    function isBlueBg(colorStr) {
      const m = colorStr.match(/\d+/g);
      if (!m || m.length < 3) return false;
      return Number(m[0]) < 40 && Number(m[1]) < 110 && Number(m[2]) > 200;
    }

    function renderFrame(now) {
      if (!state.pixelTrailEnabled) {
        active.clear();
        clearOverlay();
        rafId = null;
        return;
      }

      const dt = lastTime ? Math.min(now - lastTime, 50) : 16;
      lastTime = now;

      resizeOverlay();
      clearOverlay();
      const m = getDrawMetrics();

      active.forEach((p, key) => {
        p.age += dt;
        if (p.age >= p.life) {
          active.delete(key);
          return;
        }
        const t = p.age / p.life;
        // Snappy pop curve (peaks quickly around t=0.3)
        const env = t < 0.3 ? Math.sin((t / 0.3) * (Math.PI / 2)) : Math.pow(1 - (t - 0.3) / 0.7, 1.5);
        const popScale = 1 + 0.9 * env * p.strength;
        const hopY = -10 * env * p.strength;
        const shiftX = -3 * env * p.strength;

        const baseX = m.offsetX + p.gx * m.cellW;
        const baseY = m.offsetY + p.gy * m.cellH;
        const w = Math.max(2, Math.round(m.cellW * popScale));
        const h = Math.max(2, Math.round(m.cellH * popScale));
        const x = Math.round(baseX - (w - m.cellW) / 2 + shiftX);
        const y = Math.round(baseY - (h - m.cellH) / 2 + hopY);
        const shadowOff = Math.max(2, Math.round(5 * env * p.strength));

        const dark = isDarkColor(p.color);
        const blueBg = isBlueBg(p.color);

        // Crisp zero-blur hard graphic shadow
        ctx.fillStyle = dark ? "#FF4D00" : blueBg ? "#111111" : "#111111";
        ctx.fillRect(x + shadowOff, y + shadowOff, w, h);

        // Popped pixel fill
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, w, h);

        // Subtle crisp 1px edge so blue background pixels also clearly read as popped
        if (blueBg) {
          ctx.strokeStyle = "#F6F4EF";
          ctx.lineWidth = 1.25;
          ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        }
      });

      if (active.size > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
        lastTime = 0;
      }
    }

    function popCell(gx, gy, strength) {
      if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) return;
      const key = `${gx},${gy}`;
      const existing = active.get(key);
      if (existing && existing.age < 90 && existing.strength >= strength) return;

      const color = gridColors
        ? gridColors[gy * GRID + gx]
        : FALLBACK_COLORS[(gx + gy) % FALLBACK_COLORS.length];

      active.set(key, {
        gx,
        gy,
        age: 0,
        life: strength > 0.7 ? 380 : 280,
        color,
        strength,
      });

      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    frame.addEventListener(
      "pointermove",
      (event) => {
        if (!state.pixelTrailEnabled || event.pointerType === "touch") return;
        const m = getDrawMetrics();
        const lx = event.clientX - m.rect.left - m.offsetX;
        const ly = event.clientY - m.rect.top - m.offsetY;
        if (lx < 0 || ly < 0 || lx >= m.drawW || ly >= m.drawH) return;

        const gx = Math.floor(lx / m.cellW);
        const gy = Math.floor(ly / m.cellH);
        const key = `${gx},${gy}`;
        if (key === lastCell) return;
        lastCell = key;

        popCell(gx, gy, 1.0);
        // Subtle ripple on adjacent orthogonal pixels
        popCell(gx - 1, gy, 0.42);
        popCell(gx + 1, gy, 0.42);
        popCell(gx, gy - 1, 0.42);
        popCell(gx, gy + 1, 0.42);
      },
      { passive: true }
    );

    frame.addEventListener(
      "pointerleave",
      () => {
        lastCell = "";
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      if (active.size > 0) resizeOverlay();
    });

    document.addEventListener("pixeltrailchange", (event) => {
      if (!event.detail || !event.detail.enabled) {
        stopLoop();
        active.clear();
        lastCell = "";
        clearOverlay();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Landing Page Drawing Canvas (Drag to Draw · Click to Enter)
   * --------------------------------------------------------------------- */
  function setupLandingCanvas() {
    const stage = $("landing-stage");
    const canvas = $("draw-canvas");
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const TARGET_URL = "./portfolio.html";
    const DRAG_THRESHOLD = 6;
    const STROKE_WIDTH = 4;

    let strokes = [];
    let currentStroke = null;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let hasDragged = false;
    let currentColor = "#111111";
    let navigating = false;

    function navigateToPortfolio() {
      if (navigating) return;
      navigating = true;
      navigateWithShutter(TARGET_URL, "up");
    }

    function applyStrokeStyle(color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }

    function drawFullStroke(stroke) {
      const pts = stroke.points;
      if (pts.length < 2) return;
      applyStrokeStyle(stroke.color, stroke.width);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
    }

    function drawLatestSegment(stroke) {
      const pts = stroke.points;
      const len = pts.length;
      if (len < 2) return;
      applyStrokeStyle(stroke.color, stroke.width);
      ctx.beginPath();
      if (len === 2) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      } else {
        const p0 = pts[len - 3];
        const p1 = pts[len - 2];
        const p2 = pts[len - 1];
        const startMidX = (p0.x + p1.x) / 2;
        const startMidY = (p0.y + p1.y) / 2;
        const endMidX = (p1.x + p2.x) / 2;
        const endMidY = (p1.y + p2.y) / 2;
        ctx.moveTo(startMidX, startMidY);
        ctx.quadraticCurveTo(p1.x, p1.y, endMidX, endMidY);
      }
      ctx.stroke();
    }

    function resizeAndRedraw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      strokes.forEach(drawFullStroke);
    }

    resizeAndRedraw();

    stage.addEventListener("pointerdown", (event) => {
      if (navigating || activePointerId !== null) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-landing-ui]")) return;

      activePointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      hasDragged = false;
      currentStroke = {
        color: currentColor,
        width: STROKE_WIDTH,
        points: [{ x: startX, y: startY }],
      };

      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable.
      }
    });

    stage.addEventListener("pointermove", (event) => {
      if (event.pointerId !== activePointerId || !currentStroke) return;
      const x = event.clientX;
      const y = event.clientY;

      if (!hasDragged) {
        if (Math.hypot(x - startX, y - startY) < DRAG_THRESHOLD) return;
        hasDragged = true;
        strokes.push(currentStroke);
      }

      const last = currentStroke.points[currentStroke.points.length - 1];
      if (Math.hypot(x - last.x, y - last.y) < 1.5) return;

      currentStroke.points.push({ x, y });
      drawLatestSegment(currentStroke);
    });

    function finishPointer(event, allowNavigate) {
      if (event.pointerId !== activePointerId) return;
      const shouldNavigate = allowNavigate && !hasDragged;

      if (hasDragged && currentStroke && currentStroke.points.length >= 2) {
        const last = currentStroke.points[currentStroke.points.length - 1];
        const prev = currentStroke.points[currentStroke.points.length - 2];
        applyStrokeStyle(currentStroke.color, currentStroke.width);
        ctx.beginPath();
        ctx.moveTo((prev.x + last.x) / 2, (prev.y + last.y) / 2);
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }

      try {
        if (stage.hasPointerCapture(event.pointerId)) {
          stage.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors.
      }

      activePointerId = null;
      currentStroke = null;
      hasDragged = false;

      if (shouldNavigate) {
        navigateToPortfolio();
      }
    }

    stage.addEventListener("pointerup", (event) => finishPointer(event, true));
    stage.addEventListener("pointercancel", (event) => finishPointer(event, false));

    window.addEventListener(
      "wheel",
      (event) => {
        if (event.deltaY > 0) navigateToPortfolio();
      },
      { passive: true }
    );

    // Prevent clicks on any landing UI control from bubbling into stage handlers
    document.querySelectorAll("[data-landing-ui]").forEach((el) => {
      el.addEventListener("pointerdown", (event) => event.stopPropagation());
    });

    const swatches = Array.from(document.querySelectorAll(".swatch-btn[data-draw-color]"));
    swatches.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const color = btn.dataset.drawColor;
        const name = btn.dataset.colorName || "selected";
        if (!color) return;
        currentColor = color;
        swatches.forEach((s) => s.setAttribute("aria-pressed", String(s === btn)));
        announce(`Selected ${name} ink.`);
      });
    });

    const clearBtn = $("draw-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        strokes = [];
        currentStroke = null;
        hasDragged = false;
        const w = stage.clientWidth || window.innerWidth;
        const h = stage.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        announce("Drawing canvas cleared.");
      });
    }

    const enterBtn = $("landing-enter-btn");
    if (enterBtn) {
      enterBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          navigateToPortfolio();
        }
      });
    }

    window.addEventListener("resize", resizeAndRedraw);

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        navigating = false;
        document.body.classList.remove("is-leaving");
        resizeAndRedraw();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 4-Color Swiss Shutter Page Transition
   * --------------------------------------------------------------------- */
  let isTransitioning = false;

  function resetShutterOverlay() {
    document.documentElement.classList.remove(
      "is-shutter-entering",
      "is-shutter-covering",
      "shutter-dir-down"
    );
    const overlay = $("shutter-overlay");
    if (overlay) overlay.classList.remove("is-active");
    isTransitioning = false;
  }

  function navigateWithShutter(url, dir) {
    if (isTransitioning) return;
    const overlay = $("shutter-overlay");
    if (!overlay || prefersReducedMotion()) {
      window.location.href = url;
      return;
    }

    isTransitioning = true;
    const isDown = dir === "down";
    const lastBar = overlay.querySelector(isDown ? ".shutter-bar-1" : ".shutter-bar-4");

    document.documentElement.classList.remove("is-shutter-entering", "shutter-dir-down");
    if (isDown) document.documentElement.classList.add("shutter-dir-down");
    document.documentElement.classList.add("is-shutter-covering");
    overlay.classList.remove("is-active");

    let gone = false;
    function go() {
      if (gone) return;
      gone = true;
      try {
        window.sessionStorage.setItem(
          SHUTTER_KEY,
          JSON.stringify({ ts: Date.now(), dir: isDown ? "down" : "up" })
        );
      } catch {
        // Ignore storage errors.
      }
      window.location.href = url;
    }

    const fallback = window.setTimeout(go, 600);
    if (lastBar) {
      lastBar.addEventListener(
        "transitionend",
        (event) => {
          if (event.propertyName === "transform") {
            window.clearTimeout(fallback);
            go();
          }
        },
        { once: true }
      );
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        overlay.classList.add("is-active");
      });
    });
  }

  function playShutterEnterIfNeeded() {
    const overlay = $("shutter-overlay");
    let payload = null;

    try {
      const raw = window.sessionStorage.getItem(SHUTTER_KEY);
      if (raw) {
        window.sessionStorage.removeItem(SHUTTER_KEY);
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.ts < 4000) {
          payload = parsed;
        }
      }
    } catch {
      payload = null;
    }

    if (!overlay || !payload || prefersReducedMotion()) {
      resetShutterOverlay();
      return;
    }

    const isDown = payload.dir === "down";
    const lastBar = overlay.querySelector(isDown ? ".shutter-bar-1" : ".shutter-bar-4");

    document.documentElement.classList.remove("is-shutter-covering", "shutter-dir-down");
    if (isDown) document.documentElement.classList.add("shutter-dir-down");
    document.documentElement.classList.add("is-shutter-entering");
    overlay.classList.remove("is-active");

    let cleaned = false;
    function done() {
      if (cleaned) return;
      cleaned = true;
      resetShutterOverlay();
    }

    const fallback = window.setTimeout(done, 700);
    if (lastBar) {
      lastBar.addEventListener(
        "transitionend",
        (event) => {
          if (event.propertyName === "transform") {
            window.clearTimeout(fallback);
            done();
          }
        },
        { once: true }
      );
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        overlay.classList.add("is-active");
      });
    });
  }

  function setupTransitionLinks() {
    document.querySelectorAll('a[href="./index.html"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        navigateWithShutter("./index.html", "down");
      });
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        try {
          window.sessionStorage.removeItem(SHUTTER_KEY);
        } catch {
          // Ignore.
        }
        resetShutterOverlay();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Active Navigation Highlight
   * --------------------------------------------------------------------- */
  function setupSectionObserver() {
    const sections = ["work", "about", "skills", "contact"]
      .map((id) => $(id))
      .filter(Boolean);
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));

    if (!sections.length || !navLinks.length || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const active = link.dataset.section === id;
            link.classList.toggle("is-active", active);
            if (active) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
   * Event Listeners
   * --------------------------------------------------------------------- */
  function bindEvents() {
    const filterAll = $("filter-all");
    const filterSaved = $("filter-saved");
    const emptyShowAll = $("empty-show-all");

    if (filterAll) {
      filterAll.addEventListener("click", () => {
        state.filter = "all";
        syncAllViews();
        announce(`Showing all ${content.work.projects.length} projects.`);
      });
    }

    if (filterSaved) {
      filterSaved.addEventListener("click", () => {
        state.filter = "saved";
        syncAllViews();
        announce(`Showing ${state.savedIds.size} saved projects.`);
      });
    }

    if (emptyShowAll) {
      emptyShowAll.addEventListener("click", () => {
        state.filter = "all";
        syncAllViews();
        if (filterAll) filterAll.focus();
      });
    }

    const projectsGrid = $("projects-grid");
    if (projectsGrid) {
      projectsGrid.addEventListener("click", (event) => {
        const btn = event.target.closest('[data-action="toggle-save"]');
        if (!btn) return;
        toggleSave(btn.dataset.projectId, true);
      });
    }

    const openBtn = $("open-saved-btn");
    const closeBtn = $("close-saved-btn");
    const backdrop = $("drawer-backdrop");
    const drawerList = $("saved-drawer-list");
    const drawerClear = $("drawer-clear-btn");
    const drawerFilter = $("drawer-filter-btn");

    if (openBtn) openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", () => closeDrawer(true));
    if (backdrop) backdrop.addEventListener("click", () => closeDrawer(true));
    if (drawerClear) drawerClear.addEventListener("click", clearAllSaved);

    if (drawerFilter) {
      drawerFilter.addEventListener("click", () => {
        state.filter = state.filter === "saved" ? "all" : "saved";
        syncAllViews();
        closeDrawer(false);
        const workSection = $("work");
        if (workSection) {
          workSection.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start",
          });
        }
        const targetFilter = state.filter === "saved" ? $("filter-saved") : $("filter-all");
        if (targetFilter) targetFilter.focus({ preventScroll: true });
      });
    }

    if (drawerList) {
      drawerList.addEventListener("click", (event) => {
        const removeBtn = event.target.closest('[data-action="remove-saved"]');
        if (removeBtn) {
          const allButtons = Array.from(drawerList.querySelectorAll('[data-action="remove-saved"]'));
          const idx = allButtons.indexOf(removeBtn);
          toggleSave(removeBtn.dataset.projectId, false);
          const remaining = Array.from(drawerList.querySelectorAll('[data-action="remove-saved"]'));
          if (remaining.length > 0) {
            remaining[Math.min(idx, remaining.length - 1)].focus();
          } else if (closeBtn) {
            closeBtn.focus();
          }
          return;
        }

        const jumpBtn = event.target.closest('[data-action="jump-project"]');
        if (jumpBtn) {
          jumpToProject(jumpBtn.dataset.projectId);
        }
      });
    }

    const menuBtn = $("mobile-menu-btn");
    const mobileNav = $("mobile-nav");
    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        if (state.mobileMenuOpen) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      });
    }

    if (mobileNav) {
      mobileNav.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
          closeMobileMenu();
        }
      });
    }

    const copyBtn = $("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", copyEmail);
    }

    // Keyboard: Escape & focus trap inside open drawer
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (state.drawerOpen) {
          event.preventDefault();
          closeDrawer(true);
        } else if (state.mobileMenuOpen) {
          event.preventDefault();
          closeMobileMenu();
          if (menuBtn) menuBtn.focus();
        }
        return;
      }

      if (event.key === "Tab" && state.drawerOpen) {
        const drawer = $("saved-drawer");
        if (!drawer) return;
        const focusables = getFocusable(drawer);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080 && state.mobileMenuOpen) {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Initialize
   * --------------------------------------------------------------------- */
  function init() {
    state.savedIds = loadSavedIds();
    renderMetaAndIdentity();
    renderAbout();
    renderSkills();
    renderContact();
    syncAllViews();
    enhancePopTargets(document);
    setupPopDelegation();
    bindEvents();
    setupPixelTrail();
    setupLandingCanvas();
    setupTransitionLinks();
    setupSectionObserver();
    playShutterEnterIfNeeded();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
