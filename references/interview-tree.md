# Design Alignment Interview Tree

Before generating the site, walk the user through these key design decisions (ideally one question at a time if `/grill-me` is active, or a compact multi-question prompt for quick setups). Always present a recommended default first.

## 1. LinkedIn Source
- **Public LinkedIn URL** (user provides `https://www.linkedin.com/in/<handle>/`; if login-walled, support browser sign-in or PDF fallback)
- **LinkedIn PDF export** (`More / Resources -> Save to PDF`)
- **Pasted profile text** or structured placeholders

## 2. Primary Goal & Audience
- *(Recommended)* **All-in-one digital portfolio & thought-leadership hub**
- **Career advancement & hiring opportunities** (resume-first clarity for recruiters)
- **Consulting, advisory & speaking inquiries** (service & CTA-focused)
- **Concise interactive digital resume**

## 3. Section Priority & Optional Spotlight
- Decide whether any **Thought Leadership / Speaking / Publications / Innovation** section should appear:
  - Below Experience & Projects (keeps core track record first)
  - Promoted near the top Hero area
  - Omitted (keep strictly to core experience, projects, skills, and credentials)

## 4. Profile Photo Handling
- *(Recommended)* **Local copy of LinkedIn headshot** (`assets/headshot.jpg`) with automatic SVG monogram fallback
- **Custom local image** provided by the user
- **Geometric monogram avatar** only (with easy drop-in slot for later)

## 5. Contact Privacy
- *(Recommended)* **Show public email + one-click Copy + zero-backend `mailto:` composer + LinkedIn link**
- **LinkedIn + `mailto:` composer only** (hides raw email text from page)
- **LinkedIn link only** (no email displayed or linked)

## 6. Visual Theme & Default Mode
- *(Recommended)* **Blueprint (`blueprint`) — Dark Default**: Deep slate canvas, steel-cyan accent, drafting-grid backdrop + crisp Light toggle
- **Studio (`studio`) — Light Default**: Crisp alabaster/white canvas, cobalt accent + Dark toggle
- **Warm Charcoal (`charcoal`) — Dark Default**: Obsidian charcoal with warm amber/brass accent + warm Light toggle
- **Swiss Monochrome (`swiss`) — Light Default**: High-contrast editorial monochrome with sharp cobalt focus highlights

## 7. Project Imagery Strategy
- *(Recommended)* **Real verified photos for public projects/landmarks + sleek Blueprint SVG fallback cards** for private/unphotographed projects, with an `assets/projects/` drop-in folder
- **Blueprint/typology cards only** (zero external photo fetching; user drops screenshots later)
- **User-supplied local project images**

## 8. Print / Save PDF Resume Format
- *(Recommended)* **Full Comprehensive CV** (auto-expands every role, all projects, all certifications with IDs, education, awards, and full skill taxonomy)
- **Compact Executive Resume** (concise 1–2 page print layout focusing on roles, education, and top credentials)

## 9. Hosting & Sharing Readiness
- *(Recommended)* **Free hosting ready** (Netlify Drop & GitHub Pages guide in `README.md` + Open Graph meta tags for LinkedIn share previews)
- **Local-only preview** (double-click `index.html`)
