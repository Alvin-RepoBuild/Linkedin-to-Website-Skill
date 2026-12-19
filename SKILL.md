---
name: linkedin-bento-portfolio
description: >-
  Builds a personalized, zero-dependency interactive Bento portfolio website
  (HTML5, CSS3, Vanilla JavaScript) from any user's LinkedIn profile URL or
  LinkedIn PDF export. Use when a user asks to turn their LinkedIn profile into
  an interactive personal website, digital resume, or Bento portfolio with live
  skill cross-filtering, expandable career timeline, filterable project gallery,
  light/dark themes, and print-ready PDF CV export.
---

# LinkedIn to Interactive Bento Portfolio Skill

Turn any user's LinkedIn profile into a polished, beginner-friendly, zero-dependency personal portfolio website (**HTML5 + CSS3 + Vanilla JS** — works immediately by double-clicking `index.html`, with zero `npm` packages or build tools, and deploys free to Netlify Drop or GitHub Pages).

## Privacy & Safety Rules

- **Read-only LinkedIn access**: Never modify, post, message, or change anything on the user's LinkedIn account.
- **No credential storage**: Never save, log, or embed LinkedIn cookies, session tokens, passwords, or expiring authenticated CDN URLs into project files. Always save profile headshots locally as `assets/headshot.jpg`.
- **No anti-bot bypass**: If LinkedIn presents a login wall or CAPTCHA, pause and ask the user to sign in directly in the visible browser pane or share a LinkedIn PDF export (`Resources / More -> Save to PDF`).
- **Respect privacy choices**: Always ask before publishing raw email addresses or phone numbers on the generated site.

---

## End-to-End Workflow

### Phase 1: Collect LinkedIn Input & Align Design Preferences

1. Ask the user for their **LinkedIn profile URL** (e.g., `https://www.linkedin.com/in/<handle>/`) OR a **LinkedIn PDF export** (`More -> Save to PDF`) OR pasted profile text.
2. Walk through key design decisions before coding (see [references/interview-tree.md](./references/interview-tree.md)):
   - Primary goal & target audience (portfolio hub vs. career search vs. consulting/speaking)
   - Section ordering (e.g., core experience & projects first, optional thought-leadership/speaking/innovation section above or below)
   - Profile photo handling (local copy of LinkedIn headshot vs. monogram avatar vs. local image path)
   - Contact privacy (public email + copy button + `mailto:` composer vs. LinkedIn-only)
   - Visual theme & default mode (`blueprint`, `studio`, `charcoal`, or `swiss`; Dark or Light default)
   - Project gallery imagery (verified openly licensed landmark photos + blueprint fallback cards vs. drop-in folder)
   - Print CV scope (Full Comprehensive CV vs. Executive Summary)
   - Target project directory (if no active workspace is open, propose a clean subdirectory inside the user's scratch/projects folder).

### Phase 2: Extract LinkedIn Profile Data (Read-Only)

Follow [references/linkedin-extraction-guide.md](./references/linkedin-extraction-guide.md):
1. If the user provides a LinkedIn URL, attempt to open it in the browser subagent (read-only).
   - If LinkedIn redirects to an authwall, pause and offer two frictionless paths:
     - **Option A**: Let the user sign in via the open browser tab, then resume extraction in the same tab.
     - **Option B**: Ask the user for a LinkedIn PDF export (`Resources / More -> Save to PDF`) or pasted text.
2. Extract all available sections completely (expanding `"see more"` and `"Show all"` links):
   - Top Card (Name, Headline, Location, Current Company, public links/email)
   - About / Summary
   - Experience (roles, dates, locations, full descriptions, projects mentioned, associated skills)
   - Education, Licenses & Certifications (including Credential IDs and live verify URLs), Honors & Awards, Projects, Featured items, Languages, and recent Thought Leadership / Speaking highlights (if relevant).
3. If the user chose to use their LinkedIn headshot, capture/save it locally into `assets/headshot.jpg` (never link directly to expiring LinkedIn CDN URLs).

### Phase 3: Scaffold the Zero-Dependency Project

Run the cross-platform scaffolding script to copy the clean starter templates into the target output directory:

```bash
python scripts/scaffold_portfolio.py --output "<target-project-dir>" --name "<Full Name>" --initials "<XX>" --theme "<blueprint|studio|charcoal|swiss>" --mode "<dark|light>"
```

This creates:
```text
<target-project-dir>/
├── index.html
├── css/styles.css
├── js/profile-data.js
├── js/app.js
├── assets/
│   ├── avatar-placeholder.svg
│   └── projects/
└── README.md
```

### Phase 4: Gather & Visually Verify Project Photos (Optional)

If the user has named public projects/landmarks and wants real photography:
1. Prepare a temporary JSON query list mapping project slugs to exact search terms.
2. Run the openly licensed Wikimedia Commons fetcher:
   ```bash
   python scripts/fetch_wikimedia_photos.py --queries "<queries.json>" --out-dir "<target-project-dir>/assets/projects" --manifest "<manifest.json>"
   ```
3. **MANDATORY visual check**: Inspect every downloaded image before referencing it in `js/profile-data.js`. Delete any mismatched, low-res, or wrong-city images so those projects cleanly render the custom Blueprint/Architectural SVG fallback card instead.
4. Record concise photo attribution (`Artist via Wikimedia Commons (License)`) in each project's `imageCredit` field.

### Phase 5: Populate `js/profile-data.js` & Customize `index.html`

1. Populate `js/profile-data.js` following the schema in [resources/js/profile-data.template.js](./resources/js/profile-data.template.js):
   - Deduplicate skills cleanly and group them into 3–5 domain categories tailored to the user's profession.
   - Link every project to its parent role via `roleId` and tag roles, projects, spotlight cards, and certifications with exact skill names so live cross-filtering works across the entire site.
   - Set `contact.showEmail: false` if the user prefers LinkedIn-only privacy.
   - Set `spotlightSection: null` if the user does not want a separate Innovation/Speaking section.
2. Update `<title>`, `<meta name="description">`, and Open Graph (`og:title`, `og:description`, `og:image`) tags in `index.html` so sharing the live link on LinkedIn generates a crisp preview card.
3. Update `README.md` with plain-English editing and free 2-minute publishing steps (Netlify Drop / GitHub Pages).

### Phase 6: Static Validation & Browser Visual QA

1. Run the automated static validator:
   ```bash
   python scripts/validate_portfolio.py "<target-project-dir>"
   ```
   Confirm exit code `0` (valid JS syntax, all referenced local assets exist, zero stray placeholders, valid external links).
2. Start a temporary local HTTP preview server (`python -m http.server 8765 --bind 127.0.0.1 --directory "<target-project-dir>"`) and execute the full visual & interactive QA checklist in [references/qa-checklist.md](./references/qa-checklist.md):
   - Desktop (`1440x900`) & Mobile (`390x844`) layout with zero horizontal overflow
   - Zero console errors and zero broken images
   - Dark / Light theme toggle & persistence
   - Live Skill Explorer cross-filtering + Floating Status Bar + Clear Filter
   - Expandable Experience Timeline & Project Detail Modal
   - Contact Copy Email toast (if enabled) & `@media print` CV check
3. Fix every visual or functional issue found and re-verify before delivering the site to the user.
