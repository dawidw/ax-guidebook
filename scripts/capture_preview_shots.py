#!/usr/bin/env python3
"""Capture verified screenshots at production base path /ax-guidebook/."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = Path("/opt/cursor/artifacts/ax-guidebook-qa")
BASE = "http://127.0.0.1:8765/ax-guidebook"
CAPTURE_JS = ROOT / "scripts" / "capture_playwright.mjs"

VIEWPORT_PAGES = [
    ("home", "/"),
    ("patterns", "/patterns/"),
]
MOBILE_390 = [
    ("home", "/"),
    ("patterns", "/patterns/"),
]
FULL_PAGE_1440 = [
    ("home-full", "/"),
    ("patterns-full", "/patterns/"),
    ("principles-full", "/principles/"),
    ("pattern-31-full", "/patterns/delegating-a-task/"),
    ("pattern-34-full", "/patterns/approval-ladder/"),
    ("principle-21-full", "/principles/show-who-acted/"),
    ("principle-27-full", "/principles/every-action-has-a-way-back/"),
]


def shot(url: str, dest: Path, w: int, h: int, *, full_page: bool = False) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    args = [
        "node",
        str(CAPTURE_JS),
        url,
        str(dest),
        str(w),
        str(h),
    ]
    if full_page:
        args.append("full")
    subprocess.run(args, check=True)


def main() -> None:
    sys.path.insert(0, str(ROOT / "scripts"))
    from ax_build.demos import wireframe_sheet_html  # noqa: E402

    for name, path in VIEWPORT_PAGES:
        url = BASE + path
        shot(url, OUT / f"{name}-1440.png", 1440, 900)
        print("ok", name, "1440")

    for name, path in MOBILE_390:
        shot(BASE + path, OUT / f"{name}-390.png", 390, 844)
        print("ok", name, "390")

    for name, path in FULL_PAGE_1440:
        shot(BASE + path, OUT / f"{name}-1440.png", 1440, 900, full_page=True)
        print("ok", name, "full")

    sheet_html = f"""<!DOCTYPE html><html lang="en" class="ax-root"><head>
    <meta charset="utf-8"><title>Wireframes D1–D11</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="{BASE}/css/main.css" />
    </head><body class="ax-site site-multipage" data-theme="dark">{wireframe_sheet_html()}</body></html>"""
    sheet_path = ROOT / "_site" / "wireframe-sheet.html"
    sheet_path.write_text(sheet_html, encoding="utf-8")
    shot(f"{BASE}/wireframe-sheet.html", OUT / "wireframes-d1-d11-full.png", 1440, 900, full_page=True)
    print("ok wireframe sheet")


if __name__ == "__main__":
    main()