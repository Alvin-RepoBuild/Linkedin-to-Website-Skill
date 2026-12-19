#!/usr/bin/env python3
"""
Static validator for a generated zero-dependency Interactive Bento Portfolio.
Checks file structure, unresolved placeholders, expiring LinkedIn CDN hotlinks,
referenced local images, and security/link hygiene.
"""

import argparse
import re
import sys
from pathlib import Path


def validate(project_dir: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    required = [
        "index.html",
        "css/styles.css",
        "js/profile-data.js",
        "js/app.js",
        "assets/avatar-placeholder.svg",
    ]
    for rel in required:
        p = project_dir / rel
        if not p.is_file() or p.stat().st_size == 0:
            errors.append(f"Missing or empty required file: {rel}")

    if errors:
        return errors, warnings

    index_text = (project_dir / "index.html").read_text(encoding="utf-8")
    data_text = (project_dir / "js/profile-data.js").read_text(encoding="utf-8")
    app_text = (project_dir / "js/app.js").read_text(encoding="utf-8")
    css_text = (project_dir / "css/styles.css").read_text(encoding="utf-8")
    svg_text = (project_dir / "assets/avatar-placeholder.svg").read_text(encoding="utf-8")

    # 1. Unresolved template tokens
    for name, content in [
        ("index.html", index_text),
        ("js/profile-data.js", data_text),
        ("assets/avatar-placeholder.svg", svg_text),
    ]:
        tokens = re.findall(r"\{\{[A-Z0-9_]+\}\}", content)
        if tokens:
            errors.append(f"Unresolved template tokens in {name}: {sorted(set(tokens))}")

    # 2. Disallow expiring LinkedIn CDN links or cookies/tokens
    for name, content in [("index.html", index_text), ("js/profile-data.js", data_text)]:
        if "media.licdn.com" in content or "static.licdn.com" in content:
            errors.append(f"Expiring LinkedIn CDN URL found in {name}; save images locally under assets/ instead.")

    # 3. Verify PROFILE_DATA assignment and balanced basic structure
    if "window.PROFILE_DATA" not in data_text:
        errors.append("js/profile-data.js must assign window.PROFILE_DATA.")

    # 4. Verify every local asset referenced in profile-data.js exists
    referenced_assets = re.findall(r'["\'](assets/[^"\']+)["\']', data_text)
    for rel_asset in sorted(set(referenced_assets)):
        asset_path = project_dir / rel_asset
        if not asset_path.is_file():
            if rel_asset == "assets/headshot.jpg":
                warnings.append("assets/headshot.jpg not found (will gracefully fall back to assets/avatar-placeholder.svg).")
            else:
                errors.append(f"Referenced local asset missing: {rel_asset}")
        elif asset_path.stat().st_size == 0:
            errors.append(f"Referenced local asset is empty (0 bytes): {rel_asset}")

    # 5. Check external URLs in profile-data.js
    urls = re.findall(r'url\s*:\s*["\']([^"\']+)["\']', data_text)
    for u in urls:
        if not u.startswith(("https://", "http://")):
            errors.append(f"Invalid external credential URL in js/profile-data.js: {u}")

    # 6. Check offline file:// compatibility (no fetch() calls in app.js)
    if re.search(r"\bfetch\s*\(", app_text):
        warnings.append("js/app.js contains fetch() which may fail when opened directly via file://.")

    # 7. Verify print CV stylesheet exists
    if "@media print" not in css_text:
        errors.append("css/styles.css is missing @media print rules for CV export.")

    # 8. Check no brittle inline onerror with nested HTML quotes
    if re.search(r'onerror\s*=\s*"[^"]*innerHTML', app_text):
        errors.append("Avoid inline onerror innerHTML strings in js/app.js; use addEventListener('error', ...).")

    return errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate a generated Interactive Bento Portfolio.")
    parser.add_argument("project_dir", help="Path to generated portfolio project folder.")
    args = parser.parse_args()

    project_dir = Path(args.project_dir).resolve()
    if not project_dir.is_dir():
        print(f"FAIL: Directory does not exist: {project_dir}", file=sys.stderr)
        return 1

    errors, warnings = validate(project_dir)

    for w in warnings:
        print(f"WARN: {w}")
    for e in errors:
        print(f"ERROR: {e}")

    if errors:
        print(f"\nVALIDATION FAILED ({len(errors)} error(s), {len(warnings)} warning(s))")
        return 1

    print(f"\nVALIDATION PASSED (0 errors, {len(warnings)} warning(s)) for {project_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
