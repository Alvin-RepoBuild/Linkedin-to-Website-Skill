#!/usr/bin/env python3
"""
Scaffold a zero-dependency Interactive Bento Portfolio from the skill's
starter templates. Cross-platform (Windows, macOS, Linux), Python 3 stdlib only.
"""

import argparse
import shutil
from pathlib import Path

VALID_THEMES = {"blueprint", "studio", "charcoal", "swiss"}
VALID_MODES = {"dark", "light"}


def replace_tokens(text: str, tokens: dict[str, str]) -> str:
    for key, val in tokens.items():
        text = text.replace(key, val)
    return text


def generate_readme(name: str) -> str:
    return f"""# {name} — Interactive Personal Portfolio

A zero-dependency interactive portfolio website built with plain **HTML5, CSS3, and Vanilla JavaScript**.

## Preview Locally
Double-click `index.html` to open it directly in your browser (no server or build step required).

## Edit Your Profile Content
Open `js/profile-data.js` in any text editor, update your bio, experience, projects, skills, or certifications, save (`Ctrl+S`), and refresh your browser.

- **Profile Photo**: Place your square portrait at `assets/headshot.jpg` (automatically falls back to `assets/avatar-placeholder.svg` if missing).
- **Project Photos**: Place photos inside `assets/projects/` and set `image: "assets/projects/<filename>.jpg"` on the corresponding project in `js/profile-data.js`.

## Export Printable CV (PDF)
Click **Print CV** in the header and choose **Save as PDF**. The built-in `@media print` stylesheet formats a clean, ink-friendly CV automatically.

## Publish Online for Free (2 Minutes)
- **Netlify Drop**: Drag this entire folder onto https://app.netlify.com/drop
- **GitHub Pages**: Push this folder to a public GitHub repo and enable **Settings -> Pages -> Deploy from branch (`main` / root)**.
"""


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Scaffold a zero-dependency interactive Bento portfolio."
    )
    parser.add_argument("--output", required=True, help="Target project directory path.")
    parser.add_argument("--name", required=True, help="User's full name.")
    parser.add_argument("--initials", default="", help="2-letter monogram initials (auto-derived if omitted).")
    parser.add_argument("--theme", default="blueprint", choices=sorted(VALID_THEMES), help="Color palette.")
    parser.add_argument("--mode", default="dark", choices=sorted(VALID_MODES), help="Default light/dark mode.")
    parser.add_argument("--force", action="store_true", help="Overwrite existing files in target directory.")
    args = parser.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    resources_dir = skill_root / "resources"
    out_dir = Path(args.output).resolve()

    if not resources_dir.is_dir():
        raise SystemExit(f"ERROR: resources directory not found at {resources_dir}")

    initials = args.initials.strip().upper()
    if not initials:
        parts = [p for p in args.name.strip().split() if p]
        initials = (parts[0][0] + parts[-1][0]).upper() if len(parts) >= 2 else (parts[0][:2].upper() if parts else "ME")

    tokens = {
        "{{FULL_NAME}}": args.name.strip(),
        "{{INITIALS}}": initials,
        "{{PALETTE}}": args.theme,
        "{{DEFAULT_MODE}}": args.mode,
    }

    (out_dir / "css").mkdir(parents=True, exist_ok=True)
    (out_dir / "js").mkdir(parents=True, exist_ok=True)
    (out_dir / "assets" / "projects").mkdir(parents=True, exist_ok=True)

    file_map = [
        (resources_dir / "index.html", out_dir / "index.html", True),
        (resources_dir / "css" / "styles.css", out_dir / "css" / "styles.css", False),
        (resources_dir / "js" / "app.js", out_dir / "js" / "app.js", False),
        (resources_dir / "js" / "profile-data.template.js", out_dir / "js" / "profile-data.js", True),
        (resources_dir / "assets" / "avatar-placeholder.svg", out_dir / "assets" / "avatar-placeholder.svg", True),
    ]

    for src, dst, substitute in file_map:
        if dst.exists() and not args.force:
            print(f"SKIP (exists, use --force to overwrite): {dst}")
            continue
        if substitute:
            content = src.read_text(encoding="utf-8")
            dst.write_text(replace_tokens(content, tokens), encoding="utf-8")
        else:
            shutil.copy2(src, dst)
        print(f"CREATED: {dst}")

    readme_path = out_dir / "README.md"
    if not readme_path.exists() or args.force:
        readme_path.write_text(generate_readme(args.name.strip()), encoding="utf-8")
        print(f"CREATED: {readme_path}")

    print(f"\nScaffold complete at: {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
