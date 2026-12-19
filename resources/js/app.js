/**
 * ============================================================================
 * GENERIC INTERACTIVE BENTO PORTFOLIO ENGINE (VANILLA JS · ZERO DEPENDENCIES)
 * ============================================================================
 * Dynamically renders any user's window.PROFILE_DATA with:
 * - Multi-palette Dark/Light theming with localStorage persistence
 * - Live cross-page Skill Explorer filtering + floating status bar
 * - Expandable Career Timeline linked to projects
 * - Dynamic Project Gallery filters (derived from data) + accessible Detail Modal
 * - Optional Spotlight section (gracefully hides when null/empty)
 * - Privacy-aware Contact section (public email or LinkedIn-only)
 * - Print-ready Comprehensive CV support
 */

(function () {
  "use strict";

  const DATA = window.PROFILE_DATA;
  if (!DATA) {
    console.error("PROFILE_DATA not found. Load js/profile-data.js before js/app.js.");
    return;
  }

  const projectsList = Array.isArray(DATA.projects) ? DATA.projects : [];
  const certsList = Array.isArray(DATA.certifications) ? DATA.certifications : [];
  const expList = Array.isArray(DATA.experience) ? DATA.experience : [];
  const spotlightCards =
    DATA.spotlightSection && Array.isArray(DATA.spotlightSection.cards)
      ? DATA.spotlightSection.cards
      : [];

  const firstRoleId = expList.length > 0 ? expList[0].id : null;

  const state = {
    activeSkillTab: "all",
    skillSearch: "",
    selectedSkills: new Set(),
    expandedRoles: new Set(firstRoleId ? [firstRoleId] : []),
    activeProjectGroup: "All",
    activeCertCategory: "All",
    activeTopicIndex: 0
  };

  // ---------- Helpers ----------
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function matchesSelectedSkills(itemSkills) {
    if (state.selectedSkills.size === 0) return true;
    if (!Array.isArray(itemSkills)) return false;
    for (const skill of state.selectedSkills) {
      if (itemSkills.includes(skill)) return true;
    }
    return false;
  }

  function countSkillMatches(skill) {
    let count = 0;
    expList.forEach((r) => { if ((r.skills || []).includes(skill)) count++; });
    projectsList.forEach((p) => { if ((p.skills || []).includes(skill)) count++; });
    certsList.forEach((c) => { if ((c.skills || []).includes(skill)) count++; });
    spotlightCards.forEach((s) => { if ((s.tags || []).includes(skill)) count++; });
    return count;
  }

  function getBlueprintIconSvg(sector) {
    const lower = (sector || "").toLowerCase();
    if (lower.includes("data") || lower.includes("ai") || lower.includes("software") || lower.includes("web") || lower.includes("product")) {
      return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="8" y="12" width="48" height="34" rx="3"/>
        <path d="M8 22h48M22 46l-4 8h28l-4-8M20 31l5 4-5 4M30 39h10"/>
      </svg>`;
    }
    if (lower.includes("residential") || lower.includes("housing")) {
      return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="14" y="12" width="22" height="42" rx="1"/>
        <rect x="36" y="24" width="14" height="30" rx="1"/>
        <path d="M8 54h48M20 20h10M20 28h10M20 36h10M20 44h10M41 32h4M41 40h4"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
      <rect x="12" y="16" width="24" height="38"/>
      <rect x="36" y="8" width="16" height="46"/>
      <path d="M6 54h52M18 24h12M18 32h12M18 40h12M42 16h4M42 24h4M42 32h4M42 40h4"/>
    </svg>`;
  }

  // ---------- 1. Brand, Theme & Palette ----------
  function initThemeAndBrand() {
    const themeCfg = DATA.theme || {};
    const palette = themeCfg.palette || document.documentElement.getAttribute("data-palette") || "blueprint";
    const defaultMode = themeCfg.defaultMode || document.documentElement.getAttribute("data-theme") || "dark";

    document.documentElement.setAttribute("data-palette", palette);

    const storageKey = "portfolio-theme-" + (DATA.profile.initials || "user").toLowerCase();
    const saved = localStorage.getItem(storageKey);
    const activeMode = saved === "light" || saved === "dark" ? saved : defaultMode;
    document.documentElement.setAttribute("data-theme", activeMode);

    const p = DATA.profile || {};
    const brandMark = document.getElementById("brand-mark");
    const brandName = document.getElementById("brand-name");
    const brandSub = document.getElementById("brand-sub");
    const footerName = document.getElementById("footer-name");
    const footerLinkedin = document.getElementById("footer-linkedin");

    if (brandMark && p.initials) brandMark.textContent = p.initials;
    if (brandName && p.name) brandName.textContent = p.name;
    if (brandSub && p.brandSub) brandSub.textContent = p.brandSub;
    if (footerName && p.name) footerName.textContent = p.name;
    if (footerLinkedin && p.linkedinUrl) {
      footerLinkedin.href = p.linkedinUrl;
    } else if (footerLinkedin) {
      footerLinkedin.hidden = true;
    }

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(storageKey, next);
        showToast(next === "dark" ? "Switched to Dark Mode" : "Switched to Light Mode");
      });
    }
  }

  // ---------- 2. Print CV Header ----------
  function renderPrintHeader() {
    const el = document.getElementById("print-cv-header");
    if (!el) return;
    const p = DATA.profile || {};
    const contact = DATA.contact || {};
    const parts = [p.location];
    if (contact.showEmail && contact.email) parts.push(contact.email);
    if (p.linkedinUrl) parts.push(p.linkedinUrl);

    el.innerHTML = `
      <h1>${escapeHtml(p.name)}</h1>
      <div class="print-cv-headline">${escapeHtml(p.headline || p.roleTitle)}</div>
      <div class="print-cv-contact">${parts.filter(Boolean).map(escapeHtml).join(" &nbsp;|&nbsp; ")}</div>
    `;

    const printBtn = document.getElementById("print-cv-btn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    let savedTab = state.activeSkillTab;
    let savedSearch = state.skillSearch;
    window.addEventListener("beforeprint", () => {
      savedTab = state.activeSkillTab;
      savedSearch = state.skillSearch;
      state.activeSkillTab = "all";
      state.skillSearch = "";
      renderSkillChips();
    });
    window.addEventListener("afterprint", () => {
      state.activeSkillTab = savedTab;
      state.skillSearch = savedSearch;
      renderSkillChips();
    });
  }

  // ---------- 3. Bento Hero ----------
  function renderHero() {
    const container = document.getElementById("bento-hero");
    if (!container) return;
    const p = DATA.profile || {};

    const statsHtml = (DATA.stats || [])
      .map(
        (s) => `
        <div class="stat-tile">
          <div class="stat-value">${escapeHtml(s.value)}</div>
          <div>
            <div class="stat-label">${escapeHtml(s.label)}</div>
            <div class="stat-sub">${escapeHtml(s.sub)}</div>
          </div>
        </div>`
      )
      .join("");

    const aboutHtml = (p.aboutParagraphs || [])
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");

    const pillarsHtml = (DATA.corePillars || [])
      .map(
        (pillar) => `
        <div class="pillar-item">
          <span class="pillar-code">PILLAR // ${escapeHtml(pillar.code)}</span>
          <h4>${escapeHtml(pillar.title)}</h4>
          <p>${escapeHtml(pillar.description)}</p>
        </div>`
      )
      .join("");

    const badgesHtml = (p.heroBadges || [])
      .map((b) => `<span class="cred-pill">${escapeHtml(b)}</span>`)
      .join("");

    const projectsCta =
      projectsList.length > 0
        ? `<a href="#projects" class="btn btn-primary">Explore ${projectsList.length} Project${projectsList.length === 1 ? "" : "s"} &darr;</a>`
        : `<a href="#experience" class="btn btn-primary">Explore Experience &darr;</a>`;

    const linkedinCta = p.linkedinUrl
      ? `<a href="${escapeHtml(p.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">LinkedIn Profile &nearr;</a>`
      : "";

    container.innerHTML = `
      <article class="bento-card hero-identity">
        <div>
          <div class="hero-top-row">
            <div class="avatar-frame">
              <img id="hero-avatar-img" src="${escapeHtml(p.avatar || p.avatarFallback)}" alt="${escapeHtml(p.name)} portrait">
            </div>
            <div>
              <div class="hero-meta-row">
                ${p.statusBadge ? `<span class="mono-tag">${escapeHtml(p.statusBadge)}</span>` : ""}
                ${p.coordinates ? `<span class="coord-chip">${escapeHtml(p.coordinates)}</span>` : ""}
              </div>
              <h1>${escapeHtml(p.name)}</h1>
              <p class="hero-role">${escapeHtml(p.roleTitle)}${p.company ? ` &middot; ${escapeHtml(p.company)}` : ""}</p>
            </div>
          </div>
        </div>

        <p class="hero-pitch">${escapeHtml(p.heroPitch)}</p>

        ${badgesHtml ? `<div class="hero-credential-strip">${badgesHtml}</div>` : ""}

        <div class="hero-cta-row">
          ${projectsCta}
          <button type="button" class="btn btn-outline" id="hero-print-btn">Print Full CV (PDF)</button>
          ${linkedinCta}
        </div>
      </article>

      <aside class="bento-card hero-stats" aria-label="Career Key Metrics">
        ${statsHtml}
      </aside>

      <article class="bento-card hero-about">
        <span class="mono-tag">ABOUT</span>
        <h3>${escapeHtml(p.aboutTitle || "Background & Focus")}</h3>
        ${aboutHtml}
      </article>

      <article class="bento-card hero-pillars">
        <span class="mono-tag">CORE PRACTICE</span>
        <h3>${escapeHtml(p.pillarsTitle || "Core Practice Areas")}</h3>
        <div class="pillars-grid">${pillarsHtml}</div>
      </article>
    `;

    const avatarImg = document.getElementById("hero-avatar-img");
    if (avatarImg && p.avatarFallback) {
      avatarImg.addEventListener("error", () => {
        if (avatarImg.getAttribute("src") !== p.avatarFallback) {
          avatarImg.src = p.avatarFallback;
        }
      });
    }

    const heroPrintBtn = document.getElementById("hero-print-btn");
    if (heroPrintBtn) heroPrintBtn.addEventListener("click", () => window.print());
  }

  // ---------- 4. Skill Explorer & Cross-Filtering ----------
  function renderSkillTabs() {
    const tabContainer = document.getElementById("skill-category-tabs");
    if (!tabContainer) return;

    const tabs = [{ id: "all", name: "All Skills" }].concat(
      (DATA.skillGroups || []).map((g) => ({ id: g.id, name: g.name }))
    );

    tabContainer.innerHTML = tabs
      .map(
        (t) => `
        <button type="button" class="tab-btn ${state.activeSkillTab === t.id ? "active" : ""}" role="tab" aria-selected="${state.activeSkillTab === t.id}" data-skill-tab="${escapeHtml(t.id)}">
          ${escapeHtml(t.name)}
        </button>`
      )
      .join("");

    tabContainer.querySelectorAll("[data-skill-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSkillTab = btn.getAttribute("data-skill-tab");
        renderSkillTabs();
        renderSkillChips();
      });
    });
  }

  function renderSkillChips() {
    const grid = document.getElementById("skill-chips-grid");
    if (!grid) return;

    const groups =
      state.activeSkillTab === "all"
        ? DATA.skillGroups || []
        : (DATA.skillGroups || []).filter((g) => g.id === state.activeSkillTab);

    const query = state.skillSearch.trim().toLowerCase();
    const visibleSkills = [];
    groups.forEach((g) => {
      (g.skills || []).forEach((skill) => {
        if (!query || skill.toLowerCase().includes(query)) visibleSkills.push(skill);
      });
    });

    if (visibleSkills.length === 0) {
      grid.innerHTML = `<div class="empty-state">No skills match "<strong>${escapeHtml(state.skillSearch)}</strong>".</div>`;
      return;
    }

    grid.innerHTML = visibleSkills
      .map((skill) => {
        const active = state.selectedSkills.has(skill);
        const matches = countSkillMatches(skill);
        return `
          <button type="button" class="skill-chip ${active ? "active" : ""}" aria-pressed="${active}" data-skill-name="${escapeHtml(skill)}">
            <span>${escapeHtml(skill)}</span>
            <span class="skill-count">${matches}</span>
          </button>`;
      })
      .join("");

    grid.querySelectorAll("[data-skill-name]").forEach((btn) => {
      btn.addEventListener("click", () => toggleSkillFilter(btn.getAttribute("data-skill-name")));
    });
  }

  function toggleSkillFilter(skillName) {
    if (!skillName) return;
    if (state.selectedSkills.has(skillName)) {
      state.selectedSkills.delete(skillName);
    } else {
      state.selectedSkills.add(skillName);
    }

    if (state.selectedSkills.size > 0) {
      expList.forEach((role) => {
        if (matchesSelectedSkills(role.skills)) state.expandedRoles.add(role.id);
      });
    }
    applyCrossFilters();
  }

  function clearAllSkillFilters() {
    state.selectedSkills.clear();
    applyCrossFilters();
    showToast("Cleared skill filters — showing full portfolio");
  }

  function applyCrossFilters() {
    renderSkillChips();
    renderTimeline();
    renderProjects();
    renderSpotlight();
    renderCertifications();
    updateFloatingFilterBar();
  }

  function updateFloatingFilterBar() {
    const bar = document.getElementById("floating-filter-bar");
    const inlineClear = document.getElementById("clear-skills-inline");
    const labelEl = document.getElementById("floating-filter-label");
    const countsEl = document.getElementById("floating-filter-counts");
    if (!bar) return;

    if (state.selectedSkills.size === 0) {
      bar.hidden = true;
      if (inlineClear) inlineClear.hidden = true;
      return;
    }

    const activeList = Array.from(state.selectedSkills);
    const matchedRoles = expList.filter((r) => matchesSelectedSkills(r.skills)).length;
    const matchedProjects = projectsList.filter((p) => matchesSelectedSkills(p.skills)).length;
    const matchedCerts = certsList.filter((c) => matchesSelectedSkills(c.skills)).length;

    labelEl.textContent =
      activeList.length <= 2
        ? `Filtering by: ${activeList.join(" + ")}`
        : `Filtering by ${activeList.length} skills (${activeList[0]}, ${activeList[1]}...)`;

    countsEl.textContent = `${matchedRoles} role${matchedRoles === 1 ? "" : "s"} · ${matchedProjects} project${matchedProjects === 1 ? "" : "s"} · ${matchedCerts} credential${matchedCerts === 1 ? "" : "s"}`;

    bar.hidden = false;
    if (inlineClear) inlineClear.hidden = false;
  }

  // ---------- 5. Career Timeline ----------
  function renderTimeline() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;
    const hasSkillFilter = state.selectedSkills.size > 0;

    container.innerHTML = expList
      .map((role) => {
        const isExpanded = state.expandedRoles.has(role.id);
        const isMatch = matchesSelectedSkills(role.skills);
        const stateClass = hasSkillFilter ? (isMatch ? "is-highlighted" : "is-dimmed") : "";
        const linkedProjects = projectsList.filter((p) => p.roleId === role.id);

        const projectPillsHtml = linkedProjects
          .map(
            (proj) => `
            <button type="button" class="role-project-pill" data-open-project="${escapeHtml(proj.id)}">
              <span>${escapeHtml(proj.code || "PRJ")}</span>
              <span>${escapeHtml(proj.name)}</span>
            </button>`
          )
          .join("");

        const skillTagsHtml = (role.skills || [])
          .map((skill) => {
            const matched = state.selectedSkills.has(skill);
            return `<button type="button" class="mini-tag ${matched ? "matched" : ""}" data-inline-skill="${escapeHtml(skill)}">${escapeHtml(skill)}</button>`;
          })
          .join("");

        const highlightsHtml = (role.highlights || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");

        return `
          <article class="bento-card role-card ${isExpanded ? "expanded" : ""} ${stateClass}" id="role-${escapeHtml(role.id)}">
            <button type="button" class="role-header-btn" aria-expanded="${isExpanded}" data-toggle-role="${escapeHtml(role.id)}">
              <div class="role-title-block">
                <h3>${escapeHtml(role.role)}</h3>
                <div class="role-company">${escapeHtml(role.company)}${role.employmentType ? ` &middot; ${escapeHtml(role.employmentType)}` : ""}</div>
                <div class="role-meta">
                  <span>${escapeHtml(role.period)}${role.duration ? ` (${escapeHtml(role.duration)})` : ""}</span>
                  ${role.location ? `<span>&bull;</span><span>${escapeHtml(role.location)}</span>` : ""}
                  ${linkedProjects.length > 0 ? `<span>&bull;</span><span>${linkedProjects.length} project${linkedProjects.length === 1 ? "" : "s"}</span>` : ""}
                </div>
              </div>
              <span class="role-toggle-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </button>

            <p class="role-summary">${escapeHtml(role.summary)}</p>

            <div class="role-details">
              <span class="sub-label">Key Responsibilities &amp; Impact</span>
              <ul class="role-highlights">${highlightsHtml}</ul>

              ${
                linkedProjects.length > 0
                  ? `<div class="role-projects-strip">
                       <span class="sub-label">Projects Involved (${linkedProjects.length}) — click to inspect</span>
                       <div class="role-project-pills">${projectPillsHtml}</div>
                     </div>`
                  : ""
              }

              <div>
                <span class="sub-label">Skills Applied</span>
                <div class="mini-tags">${skillTagsHtml}</div>
              </div>
            </div>
          </article>`;
      })
      .join("");

    container.querySelectorAll("[data-toggle-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-role");
        if (state.expandedRoles.has(id)) state.expandedRoles.delete(id);
        else state.expandedRoles.add(id);
        renderTimeline();
        syncExpandAllButton();
      });
    });

    container.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openProjectModal(btn.getAttribute("data-open-project"));
      });
    });

    bindInlineSkillTags(container);
    syncExpandAllButton();
  }

  function syncExpandAllButton() {
    const btn = document.getElementById("toggle-all-roles");
    if (!btn) return;
    btn.textContent = state.expandedRoles.size === expList.length ? "Collapse All Roles" : "Expand All Roles";
  }

  // ---------- 6. Projects Gallery & Modal ----------
  function renderProjectGroupFilters() {
    const section = document.getElementById("projects");
    const navLink = document.getElementById("nav-projects");
    const mobileNavLink = document.getElementById("mobile-nav-projects");

    if (projectsList.length === 0) {
      if (section) section.hidden = true;
      if (navLink) navLink.hidden = true;
      if (mobileNavLink) mobileNavLink.hidden = true;
      return;
    }

    const meta = DATA.projectsMeta || {};
    const kicker = document.getElementById("projects-kicker");
    const heading = document.getElementById("projects-heading");
    const subtitle = document.getElementById("projects-subtitle");
    if (kicker && meta.kicker) kicker.textContent = meta.kicker;
    if (heading && meta.heading) heading.textContent = meta.heading;
    if (subtitle && meta.subtitle) subtitle.textContent = meta.subtitle;

    const container = document.getElementById("project-group-filters");
    if (!container) return;

    const uniqueGroups = Array.from(new Set(projectsList.map((p) => p.group || p.region).filter(Boolean)));
    const groups = ["All"].concat(uniqueGroups);

    container.innerHTML = groups
      .map((grp) => {
        const count =
          grp === "All"
            ? projectsList.length
            : projectsList.filter((p) => (p.group || p.region) === grp).length;
        return `
          <button type="button" class="filter-pill ${state.activeProjectGroup === grp ? "active" : ""}" data-project-group="${escapeHtml(grp)}">
            ${escapeHtml(grp)} (${count})
          </button>`;
      })
      .join("");

    container.querySelectorAll("[data-project-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeProjectGroup = btn.getAttribute("data-project-group");
        renderProjectGroupFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const countPill = document.getElementById("projects-count-pill");
    if (!grid || projectsList.length === 0) return;

    let visibleCount = 0;

    const cardsHtml = projectsList
      .map((proj) => {
        const groupVal = proj.group || proj.region || "";
        const groupMatch = state.activeProjectGroup === "All" || groupVal === state.activeProjectGroup;
        const skillMatch = matchesSelectedSkills(proj.skills);
        const visible = groupMatch && skillMatch;
        if (visible) visibleCount++;

        const mediaInner = proj.image
          ? `<img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.name)}" loading="lazy" data-fallback-sector="${escapeHtml(proj.sector || "")}" data-fallback-code="${escapeHtml(proj.code || "PRJ")}">`
          : `<div class="project-blueprint-visual">
               ${getBlueprintIconSvg(proj.sector)}
               <span class="blueprint-spec-code">${escapeHtml(proj.code || "PRJ")} // ${escapeHtml(proj.sector || "PROJECT")}</span>
             </div>`;

        const miniTags = (proj.skills || [])
          .slice(0, 4)
          .map((skill) => {
            const matched = state.selectedSkills.has(skill);
            return `<span class="mini-tag ${matched ? "matched" : ""}" data-inline-skill="${escapeHtml(skill)}">${escapeHtml(skill)}</span>`;
          })
          .join("");

        return `
          <article class="bento-card project-card ${visible ? "" : "is-hidden"}" tabindex="0" role="button" aria-label="Inspect project: ${escapeHtml(proj.name)}" data-project-card="${escapeHtml(proj.id)}">
            <div class="project-media">
              ${mediaInner}
              <div class="project-media-badges">
                <span class="media-badge">${escapeHtml(proj.code || "PRJ")}</span>
                ${proj.sector ? `<span class="media-badge">${escapeHtml(proj.sector)}</span>` : ""}
              </div>
            </div>
            <div class="project-body">
              <div>
                <h3>${escapeHtml(proj.name)}</h3>
                <div class="project-meta-line">${[proj.city, proj.company].filter(Boolean).map(escapeHtml).join(" &middot; ")}</div>
              </div>
              <p class="project-scope-preview">${escapeHtml(proj.scope)}</p>
              <div class="mini-tags">${miniTags}</div>
              <div class="project-footer">
                <span>View Scope &amp; Details</span>
                <span>&rarr;</span>
              </div>
            </div>
          </article>`;
      })
      .join("");

    grid.innerHTML =
      visibleCount > 0
        ? cardsHtml
        : `${cardsHtml}<div class="empty-state no-print">No projects match the current filters. <button type="button" class="btn btn-outline btn-xs" id="reset-project-filters" style="margin-left:0.5rem;">Reset Filters</button></div>`;

    if (countPill) {
      countPill.textContent =
        visibleCount === projectsList.length ? `${projectsList.length}` : `${visibleCount} / ${projectsList.length}`;
    }

    // Clean JS image fallback listener (avoids brittle inline onerror quotes)
    grid.querySelectorAll(".project-media img").forEach((img) => {
      img.addEventListener("error", () => {
        const sector = img.getAttribute("data-fallback-sector") || "";
        const code = img.getAttribute("data-fallback-code") || "PRJ";
        const fallback = document.createElement("div");
        fallback.className = "project-blueprint-visual";
        fallback.innerHTML = `${getBlueprintIconSvg(sector)}<span class="blueprint-spec-code">${escapeHtml(code)} // ${escapeHtml(sector || "PROJECT")}</span>`;
        img.replaceWith(fallback);
      });
    });

    grid.querySelectorAll("[data-project-card]").forEach((card) => {
      const id = card.getAttribute("data-project-card");
      card.addEventListener("click", (e) => {
        const skillTag = e.target.closest("[data-inline-skill]");
        if (skillTag) {
          e.stopPropagation();
          toggleSkillFilter(skillTag.getAttribute("data-inline-skill"));
          return;
        }
        openProjectModal(id);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(id);
        }
      });
    });

    const resetBtn = document.getElementById("reset-project-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.activeProjectGroup = "All";
        state.selectedSkills.clear();
        renderProjectGroupFilters();
        applyCrossFilters();
      });
    }
  }

  function openProjectModal(projectId) {
    const proj = projectsList.find((p) => p.id === projectId);
    const modal = document.getElementById("project-modal");
    const body = document.getElementById("modal-body");
    if (!proj || !modal || !body) return;

    const parentRole = expList.find((r) => r.id === proj.roleId);
    const groupVal = proj.group || proj.region || "";

    const heroVisual = proj.image
      ? `<img class="modal-hero-img" src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.name)}">`
      : `<div class="modal-blueprint-hero">
           <div class="project-blueprint-visual">
             ${getBlueprintIconSvg(proj.sector)}
             <span class="blueprint-spec-code">${escapeHtml(proj.code || "PRJ")} // ${escapeHtml(proj.sector || "PROJECT")}</span>
           </div>
         </div>`;

    const skillTagsHtml = (proj.skills || [])
      .map((skill) => {
        const matched = state.selectedSkills.has(skill);
        return `<button type="button" class="mini-tag ${matched ? "matched" : ""}" data-modal-skill="${escapeHtml(skill)}">${escapeHtml(skill)}</button>`;
      })
      .join("");

    body.innerHTML = `
      ${heroVisual}
      <div class="modal-content-pad">
        <div class="hero-meta-row" style="margin-bottom:0;">
          <span class="mono-tag">${escapeHtml(proj.code || "PRJ")}${groupVal ? ` &middot; ${escapeHtml(groupVal)}` : ""}</span>
          ${proj.sector ? `<span class="coord-chip">${escapeHtml(proj.sector)}</span>` : ""}
        </div>
        <h3 id="modal-project-title" style="font-size:1.45rem;margin-bottom:0;">${escapeHtml(proj.name)}</h3>
        <div class="project-meta-line">${[proj.city, proj.company].filter(Boolean).map(escapeHtml).join(" &middot; ")}${parentRole ? ` (${escapeHtml(parentRole.role)} &middot; ${escapeHtml(parentRole.period)})` : ""}</div>
        <p style="color:var(--text-secondary);margin-bottom:0;">${escapeHtml(proj.scope)}</p>
        <div>
          <span class="sub-label">Skills &amp; Workflows (click any to filter portfolio)</span>
          <div class="mini-tags">${skillTagsHtml}</div>
        </div>
        ${proj.imageCredit ? `<div class="modal-credit">${escapeHtml(proj.imageCredit)}</div>` : ""}
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;margin-top:0.25rem;">
          ${parentRole ? `<button type="button" class="btn btn-primary btn-sm" id="modal-jump-role">View Role at ${escapeHtml(parentRole.company)} &rarr;</button>` : ""}
          <button type="button" class="btn btn-outline btn-sm" id="modal-close-secondary">Close</button>
        </div>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    body.querySelectorAll("[data-modal-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const skill = btn.getAttribute("data-modal-skill");
        closeProjectModal();
        toggleSkillFilter(skill);
        showToast(`Filtered portfolio by "${skill}"`);
      });
    });

    const jumpBtn = document.getElementById("modal-jump-role");
    if (jumpBtn && parentRole) {
      jumpBtn.addEventListener("click", () => {
        closeProjectModal();
        state.expandedRoles.add(parentRole.id);
        renderTimeline();
        const roleEl = document.getElementById(`role-${parentRole.id}`);
        if (roleEl) roleEl.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    const secondaryClose = document.getElementById("modal-close-secondary");
    if (secondaryClose) secondaryClose.addEventListener("click", closeProjectModal);
  }

  function closeProjectModal() {
    const modal = document.getElementById("project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  // ---------- 7. Optional Spotlight Section ----------
  function renderSpotlight() {
    const section = document.getElementById("spotlight");
    const navLink = document.getElementById("nav-spotlight");
    const mobileNavLink = document.getElementById("mobile-nav-spotlight");
    const grid = document.getElementById("spotlight-grid");

    if (!DATA.spotlightSection || spotlightCards.length === 0) {
      if (section) section.hidden = true;
      if (navLink) navLink.hidden = true;
      if (mobileNavLink) mobileNavLink.hidden = true;
      return;
    }

    const s = DATA.spotlightSection;
    if (navLink && s.navLabel) navLink.textContent = s.navLabel;
    if (mobileNavLink && s.navLabel) mobileNavLink.textContent = s.navLabel;

    const kicker = document.getElementById("spotlight-kicker");
    const heading = document.getElementById("spotlight-heading");
    const subtitle = document.getElementById("spotlight-subtitle");
    if (kicker && s.kicker) kicker.textContent = s.kicker;
    if (heading && s.heading) heading.textContent = s.heading;
    if (subtitle && s.intro) subtitle.textContent = s.intro;

    if (!grid) return;

    grid.innerHTML = spotlightCards
      .map((card) => {
        const tagsHtml = (card.tags || [])
          .map((tag) => {
            const matched = state.selectedSkills.has(tag);
            return `<button type="button" class="mini-tag ${matched ? "matched" : ""}" data-inline-skill="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
          })
          .join("");

        return `
          <article class="bento-card ai-card">
            <div class="ai-card-top">
              <span class="mono-tag">${escapeHtml(card.badge)}</span>
              ${card.metric ? `<span class="ai-metric-badge">${escapeHtml(card.metric)}</span>` : ""}
            </div>
            <div>
              <h3>${escapeHtml(card.title)}</h3>
              ${card.meta ? `<p class="ai-meta">${escapeHtml(card.meta)}</p>` : ""}
            </div>
            <p class="ai-desc">${escapeHtml(card.description)}</p>
            <div class="mini-tags">${tagsHtml}</div>
          </article>`;
      })
      .join("");

    bindInlineSkillTags(grid);
  }

  // ---------- 8. Certifications, Education & Awards ----------
  function renderCertFilters() {
    const container = document.getElementById("cert-category-filters");
    if (!container) return;

    if (certsList.length === 0) {
      container.hidden = true;
      return;
    }

    const uniqueCats = Array.from(new Set(certsList.map((c) => c.category).filter(Boolean)));
    const categories = ["All"].concat(uniqueCats);

    container.innerHTML = categories
      .map((cat) => {
        const count = cat === "All" ? certsList.length : certsList.filter((c) => c.category === cat).length;
        return `
          <button type="button" class="filter-pill ${state.activeCertCategory === cat ? "active" : ""}" data-cert-cat="${escapeHtml(cat)}">
            ${escapeHtml(cat)} (${count})
          </button>`;
      })
      .join("");

    container.querySelectorAll("[data-cert-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCertCategory = btn.getAttribute("data-cert-cat");
        renderCertFilters();
        renderCertifications();
      });
    });
  }

  function renderCertifications() {
    const grid = document.getElementById("certifications-grid");
    if (!grid) return;

    if (certsList.length === 0) {
      grid.hidden = true;
      return;
    }

    let visibleCount = 0;
    const hasSkillFilter = state.selectedSkills.size > 0;

    const cardsHtml = certsList
      .map((cert) => {
        const catMatch = state.activeCertCategory === "All" || cert.category === state.activeCertCategory;
        const skillMatch = matchesSelectedSkills(cert.skills);
        const visible = catMatch && skillMatch;
        if (visible) visibleCount++;

        const tagsHtml = (cert.skills || [])
          .map((skill) => {
            const matched = state.selectedSkills.has(skill);
            return `<button type="button" class="mini-tag ${matched ? "matched" : ""}" data-inline-skill="${escapeHtml(skill)}">${escapeHtml(skill)}</button>`;
          })
          .join("");

        const verifyLinkHtml = cert.url
          ? `<a class="verify-link" href="${escapeHtml(cert.url)}" target="_blank" rel="noopener noreferrer">Verify Credential &nearr;</a>`
          : `<span class="cert-id">${escapeHtml(cert.category || "Credential")}</span>`;

        return `
          <article class="bento-card cert-card ${visible ? "" : "is-hidden"} ${hasSkillFilter && skillMatch ? "is-highlighted" : ""}">
            <div class="cert-top">
              <div>
                <h3>${escapeHtml(cert.name)}</h3>
                <div class="cert-issuer">${escapeHtml(cert.issuer)}</div>
              </div>
              <span class="cert-date">${escapeHtml(cert.date)}</span>
            </div>
            ${cert.notes ? `<p class="cert-notes">${escapeHtml(cert.notes)}</p>` : ""}
            <div class="mini-tags">${tagsHtml}</div>
            <div class="cert-footer">
              <span class="cert-id">${cert.credentialId ? `ID: ${escapeHtml(cert.credentialId)}` : ""}</span>
              ${verifyLinkHtml}
            </div>
          </article>`;
      })
      .join("");

    grid.innerHTML =
      visibleCount > 0
        ? cardsHtml
        : `${cardsHtml}<div class="empty-state no-print">No certifications match this filter combination.</div>`;

    bindInlineSkillTags(grid);
  }

  function renderEducationAndAwards() {
    const eduList = document.getElementById("education-list");
    const awardsList = document.getElementById("awards-list");
    const langBox = document.getElementById("languages-box");

    if (eduList) {
      eduList.innerHTML = (DATA.education || [])
        .map(
          (edu) => `
          <div class="stack-item">
            <h4>${escapeHtml(edu.degree)}</h4>
            <div class="stack-meta">${[edu.school, edu.period, edu.highlight].filter(Boolean).map(escapeHtml).join(" &middot; ")}</div>
            ${edu.details ? `<p class="stack-desc">${escapeHtml(edu.details)}</p>` : ""}
          </div>`
        )
        .join("");
    }

    if (awardsList) {
      const awards = DATA.awards || [];
      awardsList.innerHTML =
        awards.length > 0
          ? awards
              .map(
                (award) => `
                <div class="stack-item">
                  <h4>${escapeHtml(award.title)}</h4>
                  <div class="stack-meta">${[award.issuer, award.date].filter(Boolean).map(escapeHtml).join(" &middot; ")}</div>
                </div>`
              )
              .join("")
          : `<p class="stack-desc">Continuous learning and professional recognition across delivered projects.</p>`;
    }

    if (langBox && DATA.profile && Array.isArray(DATA.profile.languages) && DATA.profile.languages.length > 0) {
      langBox.innerHTML = `<strong>Languages:</strong> ${escapeHtml(DATA.profile.languages.join(" · "))}`;
    } else if (langBox) {
      langBox.hidden = true;
    }
  }

  // ---------- 9. Privacy-Aware Interactive Contact ----------
  function renderContact() {
    const container = document.getElementById("contact-bento");
    const subtitle = document.getElementById("contact-subtitle");
    if (!container) return;

    const p = DATA.profile || {};
    const c = DATA.contact || {};
    const showEmail = Boolean(c.showEmail && c.email);
    const enableComposer = Boolean(c.enableComposer && c.email);
    const topics = Array.isArray(c.topics) && c.topics.length > 0
      ? c.topics
      : [{ label: "General Inquiry", subject: `Hello ${p.name || ""}` }];

    if (subtitle && c.subtitle) subtitle.textContent = c.subtitle;
    if (!enableComposer) container.classList.add("single-col");

    const emailRowHtml = showEmail
      ? `<div class="contact-row">
           <div>
             <small>Email Address</small>
             <strong>${escapeHtml(c.email)}</strong>
           </div>
           <button type="button" class="btn btn-outline btn-xs" id="copy-email-btn">Copy Email</button>
         </div>`
      : "";

    const linkedinHandle = (p.linkedinUrl || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    const linkedinRowHtml = p.linkedinUrl
      ? `<div class="contact-row">
           <div>
             <small>LinkedIn</small>
             <strong>${escapeHtml(linkedinHandle)}</strong>
           </div>
           <a href="${escapeHtml(p.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs">Open &nearr;</a>
         </div>`
      : "";

    const composerHtml = enableComposer
      ? `<form class="bento-card composer-card" id="quick-mail-form">
           <div>
             <span class="mono-tag">QUICK MESSAGE COMPOSER</span>
             <h3 style="margin-top:0.65rem;margin-bottom:0.25rem;">Draft an Email in One Click</h3>
             <p style="color:var(--text-secondary);font-size:0.86rem;margin-bottom:0.85rem;">
               Pick a topic below — submitting opens your default email app pre-addressed (zero backend required).
             </p>
             <div class="topic-chips">
               ${topics
                 .map(
                   (t, idx) =>
                     `<button type="button" class="topic-chip ${idx === state.activeTopicIndex ? "active" : ""}" data-topic-idx="${idx}">${escapeHtml(t.label)}</button>`
                 )
                 .join("")}
             </div>
           </div>
           <div class="form-group">
             <label for="mail-subject">Subject</label>
             <input type="text" id="mail-subject" value="${escapeHtml(topics[0].subject)}" required>
           </div>
           <div class="form-group">
             <label for="mail-body">Message</label>
             <textarea id="mail-body" rows="4" placeholder="Write a brief message..."></textarea>
           </div>
           <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
             <span style="font-size:0.78rem;color:var(--text-muted);">${showEmail ? `Opens your email app with ${escapeHtml(c.email)}` : "Opens your default email app"}</span>
             <button type="submit" class="btn btn-primary">Open in Email App &nearr;</button>
           </div>
         </form>`
      : "";

    container.innerHTML = `
      <div class="bento-card contact-info-card">
        <div>
          <span class="mono-tag">DIRECT CHANNELS</span>
          <h3 style="margin-top:0.65rem;margin-bottom:0.4rem;">Let's Connect</h3>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:1.1rem;">
            ${escapeHtml(c.subtitle || "Connect on LinkedIn or download the full printable CV.")}
          </p>
          <div class="contact-detail-list">
            ${emailRowHtml}
            ${linkedinRowHtml}
            ${
              p.location
                ? `<div class="contact-row">
                     <div>
                       <small>Location</small>
                       <strong>${[p.location, p.company].filter(Boolean).map(escapeHtml).join(" &middot; ")}</strong>
                     </div>
                   </div>`
                : ""
            }
          </div>
        </div>
        <button type="button" class="btn btn-ghost" id="contact-print-cv">
          Download / Print Full Comprehensive CV (PDF)
        </button>
      </div>
      ${composerHtml}
    `;

    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn && showEmail) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(c.email)
            .then(() => showToast(`Copied ${c.email} to clipboard`))
            .catch(() => fallbackCopy(c.email));
        } else {
          fallbackCopy(c.email);
        }
      });
    }

    const contactPrintBtn = document.getElementById("contact-print-cv");
    if (contactPrintBtn) contactPrintBtn.addEventListener("click", () => window.print());

    const subjectInput = document.getElementById("mail-subject");
    container.querySelectorAll("[data-topic-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-topic-idx"));
        state.activeTopicIndex = idx;
        container.querySelectorAll("[data-topic-idx]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (subjectInput && topics[idx]) subjectInput.value = topics[idx].subject;
      });
    });

    const form = document.getElementById("quick-mail-form");
    if (form && enableComposer) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const subject = (document.getElementById("mail-subject")?.value || "").trim();
        const body = (document.getElementById("mail-body")?.value || "").trim();
        window.location.href = `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast("Opening your default email app...");
      });
    }
  }

  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast(`Copied ${text} to clipboard`);
    } catch {
      showToast(`Email: ${text}`);
    }
    document.body.removeChild(temp);
  }

  // ---------- Global Wiring & Observers ----------
  function bindInlineSkillTags(rootEl) {
    rootEl.querySelectorAll("[data-inline-skill]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleSkillFilter(btn.getAttribute("data-inline-skill"));
      });
    });
  }

  function initGlobalEvents() {
    const searchInput = document.getElementById("skill-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.skillSearch = e.target.value;
        renderSkillChips();
      });
    }

    ["clear-skills-inline", "floating-clear-btn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", clearAllSkillFilters);
    });

    const toggleAllBtn = document.getElementById("toggle-all-roles");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        if (state.expandedRoles.size === expList.length) state.expandedRoles.clear();
        else expList.forEach((r) => state.expandedRoles.add(r.id));
        renderTimeline();
      });
    }

    const modal = document.getElementById("project-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeProjectModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeProjectModal(); });

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener("click", () => {
        const isOpen = !mobileNav.hidden;
        mobileNav.hidden = isOpen;
        mobileBtn.setAttribute("aria-expanded", String(!isOpen));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function initObservers() {
    const revealEls = document.querySelectorAll(".reveal");
    const revealAll = () => revealEls.forEach((el) => el.classList.add("is-visible"));

    if ("IntersectionObserver" in window) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "0px 0px 120px 0px" }
      );
      revealEls.forEach((el) => revealObs.observe(el));

      document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", revealAll);
      });

      const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link")).filter((l) => !l.hidden);
      const sections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);

      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => navObs.observe(sec));
    } else {
      revealAll();
    }
  }

  function init() {
    initThemeAndBrand();
    renderPrintHeader();
    renderHero();
    renderSkillTabs();
    renderSkillChips();
    renderTimeline();
    renderProjectGroupFilters();
    renderProjects();
    renderSpotlight();
    renderCertFilters();
    renderCertifications();
    renderEducationAndAwards();
    renderContact();
    initGlobalEvents();
    initObservers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
