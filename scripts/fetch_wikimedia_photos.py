#!/usr/bin/env python3
"""
Fetch openly licensed Wikimedia Commons photographs for public projects or
landmarks, saving lightweight thumbnails locally with attribution metadata.

Input JSON format (--queries):
[
  {
    "slug": "project-slug",
    "queries": ["intitle:\"Exact Landmark Name\" City", "Fallback Query"],
    "exclude": "logo|map|sign|interior|shop"
  }
]
"""

import argparse
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_EXCLUDE = r"logo|icon|map|flag|seal|coat|diagram|plan|sign|portrait|person|people|mrt|station|bus"
USER_AGENT = "LinkedInBentoPortfolioSkill/1.0 (https://commons.wikimedia.org)"


def strip_html(raw: str) -> str:
    clean = re.sub(r"<[^>]+>", "", raw or "").strip()
    return clean[:57] + "..." if len(clean) > 60 else (clean or "Wikimedia Commons Contributor")


def api_get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> int:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    dest.write_bytes(data)
    return len(data)


def search_and_fetch(item: dict, out_dir: Path, thumb_width: int) -> dict | None:
    slug = item["slug"]
    queries = item.get("queries", [])
    exclude_re = re.compile(item.get("exclude") or DEFAULT_EXCLUDE, re.IGNORECASE)

    for q in queries:
        encoded = urllib.parse.quote(q)
        url = (
            "https://commons.wikimedia.org/w/api.php?action=query&generator=search"
            f"&gsrnamespace=6&gsrsearch={encoded}&gsrlimit=12&prop=imageinfo"
            f"&iiprop=url|size|mime|extmetadata&iiurlwidth={thumb_width}&format=json"
        )
        try:
            data = api_get_json(url)
        except Exception as exc:
            print(f"WARN [{slug}] query failed ({q}): {exc}")
            continue

        pages = list((data.get("query", {}).get("pages") or {}).values())
        pages.sort(key=lambda p: p.get("index", 999))

        for page in pages:
            infos = page.get("imageinfo") or []
            if not infos:
                continue
            ii = infos[0]
            if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
                continue
            width = ii.get("width") or 0
            height = ii.get("height") or 0
            if width < 600 or height < 400 or (width / max(height, 1)) < 0.85:
                continue
            title = page.get("title", "")
            if exclude_re.search(title):
                continue

            thumb_url = ii.get("thumburl") or ii.get("url")
            ext = "png" if thumb_url.lower().endswith(".png") else "jpg"
            dest = out_dir / f"{slug}.{ext}"
            meta = ii.get("extmetadata") or {}
            artist = strip_html((meta.get("Artist") or {}).get("value", ""))
            license_name = (meta.get("LicenseShortName") or {}).get("value", "Wikimedia Commons")

            try:
                size_bytes = download_file(thumb_url, dest)
            except Exception as exc:
                print(f"WARN [{slug}] download failed: {exc}")
                continue

            return {
                "slug": slug,
                "query": q,
                "title": title,
                "file": dest.name,
                "relativePath": f"assets/projects/{dest.name}",
                "artist": artist,
                "license": license_name,
                "credit": f"Photo: {artist} via Wikimedia Commons ({license_name})",
                "pageUrl": ii.get("descriptionurl", ""),
                "sizeKb": round(size_bytes / 1024, 1),
            }
        time.sleep(0.25)

    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch verified Wikimedia Commons photos for projects.")
    parser.add_argument("--queries", required=True, help="Path to JSON file listing project photo queries.")
    parser.add_argument("--out-dir", required=True, help="Directory to save downloaded photos.")
    parser.add_argument("--manifest", required=True, help="Output JSON manifest path.")
    parser.add_argument("--width", type=int, default=1000, help="Thumbnail width in pixels (default 1000).")
    args = parser.parse_args()

    items = json.loads(Path(args.queries).read_text(encoding="utf-8"))
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    results = []
    for item in items:
        found = search_and_fetch(item, out_dir, args.width)
        if found:
            results.append(found)
            print(f"OK: {found['slug']} -> {found['file']} ({found['sizeKb']} KB) | {found['title']}")
        else:
            print(f"NONE (use blueprint card): {item['slug']}")

    manifest_path = Path(args.manifest).resolve()
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"\nSaved manifest ({len(results)} photos) to: {manifest_path}")
    print("REMINDER: Visually inspect every downloaded photo before publishing!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
