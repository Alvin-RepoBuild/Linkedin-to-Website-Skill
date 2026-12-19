# LinkedIn to Interactive Bento Portfolio — Antigravity Skill

An open-source, reusable **Antigravity Agent Skill** that transforms **any user's LinkedIn profile** (via LinkedIn URL or PDF export) into a sleek, zero-dependency, interactive personal portfolio website built with plain **HTML5, CSS3, and Vanilla JavaScript**.

## What This Skill Produces

- **Zero-Dependency Static Site**: No Node.js, no `npm install`, no build step. Works by double-clicking `index.html` locally and publishes free in 2 minutes to **Netlify Drop** or **GitHub Pages**.
- **Single Easy-to-Edit Data File**: Every role, project, skill, certification, and contact link lives in one clearly commented `js/profile-data.js` file.
- **Interactive Features Built In**:
  - **Modern Bento Overview Grid**: Framed local headshot (with automatic monogram fallback), career KPI cards, bio, and domain practice pillars.
  - **Interactive Skill Explorer with Live Cross-Filtering**: Click any skill chip to highlight and filter matching roles, projects, and certifications across the page, complete with a floating status bar and quick-jump buttons.
  - **Expandable Career Timeline**: Accordion role cards linked directly to projects and skills.
  - **Filterable Project Gallery + Detail Modal**: Dynamic category/region filters, real locally saved photos (with openly licensed Wikimedia Commons lookup helper), and sleek blueprint fallback cards for private/unphotographed work.
  - **Optional Spotlight / Thought Leadership Section**: Showcase speaking talks, articles, research, or emerging-tech highlights.
  - **4 Theme Palettes + Dark/Light Toggle**: `blueprint`, `studio`, `charcoal`, and `swiss` accents with persistent `localStorage` Dark/Light switching.
  - **Print-Ready Comprehensive CV**: Custom `@media print` stylesheet turns the site into a crisp, ink-friendly PDF resume with one click.
  - **Privacy-First Contact Section**: Supports public email + one-click Copy + zero-backend `mailto:` composer, OR LinkedIn-only mode.

---

## Installation

### Global Install (Available in All Workspaces)

Copy the `linkedin-bento-portfolio` folder into your global Antigravity skills directory:

- **Windows**: `C:\Users\<YourUsername>\.gemini\config\skills\linkedin-bento-portfolio\`
- **macOS / Linux**: `~/.gemini/config/skills/linkedin-bento-portfolio/`

### Workspace-Only Install (Per Project)

Copy `linkedin-bento-portfolio/` into `.agents/skills/linkedin-bento-portfolio/` inside your project repository.

---

## How to Use

Simply prompt your Antigravity agent with your LinkedIn URL (or PDF export), for example:

> "Use the `linkedin-bento-portfolio` skill to build my interactive portfolio website from my LinkedIn profile: `https://www.linkedin.com/in/your-handle/`"

The agent will:
1. Interview you briefly to align on design mood, theme, contact privacy, and section order.
2. Read your LinkedIn profile (read-only; supports signing in via the browser pane or uploading a LinkedIn PDF export — **never stores credentials**).
3. Scaffold the zero-dependency project using `scripts/scaffold_portfolio.py`.
4. Optionally fetch and visually verify openly licensed project photos via `scripts/fetch_wikimedia_photos.py`.
5. Validate every asset and link via `scripts/validate_portfolio.py`, then perform full desktop + mobile visual QA in the browser.

---

## Included Scripts

| Script | Purpose |
| --- | --- |
| `scripts/scaffold_portfolio.py` | Scaffolds a clean starter site from `resources/` with chosen theme palette, default mode, and monogram initials. |
| `scripts/fetch_wikimedia_photos.py` | Searches Wikimedia Commons for openly licensed landscape photos with attribution metadata for public projects/landmarks. |
| `scripts/validate_portfolio.py` | Runs static integrity checks (JS syntax, local image existence, external link hygiene, placeholder checks). |

## License

MIT License — see [LICENSE](./LICENSE).
