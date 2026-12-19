# Visual & Functional Browser QA Checklist

Before delivering any generated portfolio website, run `scripts/validate_portfolio.py` and verify every item below in a live browser (`http://127.0.0.1:<port>/`).

## 1. Automated Static Check
- [ ] `python scripts/validate_portfolio.py "<target-project-dir>"` exits with `0` and reports zero errors.

## 2. Desktop Viewport (`1440x900`)
- [ ] Zero JavaScript console errors and zero failed network/asset requests (`HTTP 404`).
- [ ] Profile headshot (`assets/headshot.jpg`) or monogram fallback loads crisply (`naturalWidth > 0`).
- [ ] Mobile hamburger menu button is **hidden** on desktop widths (`> 1024px`).
- [ ] Bento Hero cards align cleanly with compact `.mono-tag` pills (not stretched full-width).
- [ ] Every project thumbnail image loads cleanly with **zero** stray markup characters and **zero** mismatched/wrong-city imagery.
- [ ] Blueprint fallback cards render cleanly for projects with `image: null`.

## 3. Interactive Features
- [ ] **Skill Explorer**: Search input placeholder is unclipped; clicking a skill activates the chip, reveals the **Floating Cross-Filter Status Bar** with accurate `roles · projects · credentials` counts, highlights/expands matching timeline roles, filters projects & certifications, and **Clear Filter** restores everything cleanly.
- [ ] **Career Timeline**: Clicking collapsed roles expands/collapses smoothly; **Expand All / Collapse All** works; clicking a project pill inside a role opens its Project Detail Modal.
- [ ] **Projects Gallery & Modal**: Region/category filter pills accurately filter the grid and update the count badge; clicking any project card opens the modal with image/blueprint, credit, scope, and clickable skill tags; pressing `Escape`, clicking `×`, or clicking the backdrop dismisses it cleanly.
- [ ] **Spotlight Section (if enabled)**: Renders in the requested position with readable single-line badges.
- [ ] **Credentials & External Links**: Category filter pills work; every verification link has `target="_blank" rel="noopener noreferrer"`.
- [ ] **Contact Section**: If email is enabled, clicking **Copy Email** displays the toast confirmation and the `mailto:` topic chips update the Subject field cleanly. If LinkedIn-only mode is enabled, no raw email is exposed.

## 4. Theme Toggle & Persistence
- [ ] Clicking `#theme-toggle` cleanly switches between Dark and Light themes with readable contrast across all surfaces, badges, blueprint cards, and inputs.
- [ ] Theme selection persists in `localStorage`.

## 5. Mobile Viewport (`390x844`)
- [ ] Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
- [ ] Mobile navigation button is visible, opens the mobile menu drawer cleanly, and closes upon tapping any section link.

## 6. Direct `file://` & Print CV Check
- [ ] Zero `fetch()` calls required (works directly by double-clicking `index.html`).
- [ ] `@media print` hides interactive chrome (nav, search, floating bar, contact form) and expands all timeline roles for clean PDF export.
