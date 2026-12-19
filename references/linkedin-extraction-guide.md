# LinkedIn Profile Extraction Guide (Read-Only & Privacy-Safe)

## 1. Handling LinkedIn URLs Safely

LinkedIn frequently redirects unauthenticated visits (`HTTP 999`) to `/authwall`. Follow this clean sequence:

1. Ask the user for their LinkedIn URL (`https://www.linkedin.com/in/<handle>/`).
2. Open the URL using the browser subagent in **read-only** mode.
3. **Never** attempt to bypass authwalls, CAPTCHAs, or anti-bot gates.
4. If redirected to a sign-in wall, pause and offer the user two easy choices:
   - **Sign in via the open browser tab**: Once the user replies that they are logged in, resume the **same** browser subagent tab to read the full profile.
   - **Export LinkedIn as PDF**: On LinkedIn, click **Resources** (or **More**) → **Save to PDF**, then read the local PDF file directly.

## 2. Sections to Extract Completely

When reading a profile (via browser or PDF), expand `"see more"` and `"Show all"` controls so no descriptions or credentials are truncated:

- **Top Card**: Full Name, Headline, Location, Current Company, Custom links, Contact Info (check public website/GitHub/email—confirm before publishing email).
- **About**: Complete summary text (fix obvious typos gently and note any edits to the user).
- **Experience**: All roles (title, company, employment type, date range, duration, location, full bullet points/description, named projects, associated skills).
- **Projects / Featured**: Any explicit Projects or Featured items (plus projects named inside Experience descriptions).
- **Education**: School, degree, field, dates, grades/honors, activities.
- **Licenses & Certifications**: Name, issuer, issue/expiry date, Credential ID, Credential verification URL (`credly.com`, `edx.org`, `coursera.org`, etc.), associated skills.
- **Honors & Awards**, **Languages**, **Publications**, **Volunteering**, and **Recent Original Activity/Speaking Posts** (if the user wants a Thought Leadership / Spotlight section).
- **Skills**: Complete deduplicated skill list grouped into 3–5 logical domain categories.

## 3. Saving the Headshot Locally (Never Hotlink LinkedIn CDN)

LinkedIn profile image URLs (`media.licdn.com/...`) contain expiring signed query tokens (`e=...&t=...`) that break after a few weeks.

- Always save the headshot locally into `<target-project-dir>/assets/headshot.jpg`.
- Keep `<target-project-dir>/assets/avatar-placeholder.svg` as an automatic `onerror` fallback so the site never shows a broken portrait if the image is moved or replaced.
- **Never** commit or store LinkedIn cookies, auth tokens, or personal credentials anywhere in the generated project or skill files.
