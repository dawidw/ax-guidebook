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
ELEMENT_JS = ROOT / "scripts" / "capture_element.mjs"

VIEWPORT_PAGES = [
    ("home", "/"),
    ("patterns", "/patterns/"),
]
MOBILE_390 = [
    ("home", "/"),
]
FULL_PAGE_1440 = [
    ("home-full", "/"),
    ("patterns-full", "/patterns/"),
]
VIEWPORT_SCROLL_1440 = [
    ("pattern-34-1440", "/patterns/approval-ladder/", "scroll:demo-d4-under-rail"),
]
VERIFY_WIDTH = ROOT / "scripts" / "verify_viewport_width.mjs"


def shot(
    url: str,
    dest: Path,
    w: int,
    h: int,
    *,
    full_page: bool = False,
    scroll_mode: str | None = None,
) -> None:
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
    elif scroll_mode:
        args.append(scroll_mode)
    subprocess.run(args, check=True)


AUDIT_PATHS = [
    "/",
    "/patterns/",
    "/principles/",
    "/patterns/approval-ladder/",
    "/patterns/delegating-a-task/",
    "/checklist/",
    "/user-flow/",
    "/what-is-ax/",
    "/state-vocabulary/",
    "/market/",
    "/full/",
    "/sources/",
]

DELIVERABLE_PAGES = [
    ("what-is-ax", "/what-is-ax/"),
    ("user-flow", "/user-flow/"),
    ("state-vocabulary", "/state-vocabulary/"),
    ("market", "/market/"),
    ("checklist", "/checklist/"),
]

COMPONENT_CROPS_1440 = [
    ("comp-two-flows", "/what-is-ax/", "#same-task-two-flows .two-flows-block"),
    ("comp-state-table", "/state-vocabulary/", ".state-vocab-table-wrap"),
    ("comp-notify-stream", "/state-vocabulary/", "[data-notify-filter]"),
    ("comp-surfaces", "/state-vocabulary/", "[data-surface-row]"),
    ("comp-state-example", "/state-vocabulary/", ".state-vocab-example-card"),
    ("comp-market-summary", "/market/", "#market-matrix .market-summary"),
    ("comp-market-table", "/market/", "#market-matrix .table-wrap"),
]


def verify_widths() -> None:
    for w in (1440, 390):
        args = ["node", str(VERIFY_WIDTH), BASE, str(w), *AUDIT_PATHS]
        subprocess.run(args, check=True)
        print("ok viewport audit", w)


def main() -> None:
    sys.path.insert(0, str(ROOT / "scripts"))
    from ax_build.demos import wireframe_sheet_html  # noqa: E402

    verify_widths()

    for name, path in VIEWPORT_PAGES:
        url = BASE + path
        shot(url, OUT / f"{name}-1440.png", 1440, 900)
        print("ok", name, "1440")

    for name, path in MOBILE_390:
        shot(BASE + path, OUT / f"{name}-390.png", 390, 844, full_page=True)
        print("ok", name, "390 full")

    for name, path in FULL_PAGE_1440:
        shot(BASE + path, OUT / f"{name}-1440.png", 1440, 900, full_page=True)
        print("ok", name, "full")

    subprocess.run(
        [
            "node",
            str(ELEMENT_JS),
            BASE + "/",
            '#patterns-preview a[href*="design-system-for-agents"]',
            str(OUT / "home-tile-311-element.png"),
            "1440",
            "900",
        ],
        check=True,
    )
    print("ok home-tile-311-element")

    for w, suffix in ((1440, "1440"), (390, "390")):
        subprocess.run(
            [
                "node",
                str(ELEMENT_JS),
                BASE + "/",
                "a.pattern-mosaic-cap--guide",
                str(OUT / f"home-tile-whole-guide-{suffix}.png"),
                str(w),
                "900" if w == 1440 else "844",
            ],
            check=True,
        )
        print("ok home-tile-whole-guide", suffix)

    for name, path, scroll in VIEWPORT_SCROLL_1440:
        shot(BASE + path, OUT / f"{name}.png", 1440, 900, scroll_mode=scroll)
        print("ok", name)

    for name, path in DELIVERABLE_PAGES:
        shot(BASE + path, OUT / f"{name}-1440-full.png", 1440, 900, full_page=True)
        shot(BASE + path, OUT / f"{name}-390-full.png", 390, 844, full_page=True)
        print("ok deliverable", name)

    for name, path, selector in COMPONENT_CROPS_1440:
        subprocess.run(
            [
                "node",
                str(ELEMENT_JS),
                BASE + path,
                selector,
                str(OUT / f"{name}-1440.png"),
                "1440",
                "900",
            ],
            check=True,
        )
        print("ok component", name)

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