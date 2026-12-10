#!/usr/bin/env python3
"""Generate isometric line principle covers (2.1–2.8) matching pattern cover style."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "covers-v2"

# (id_suffix, accent_kind)
PRINCIPLES = [
    ("2-1-show-who-acted", "nameplate"),
    ("2-2-agents-never-pass-as-people", "hex-vs-round"),
    ("2-3-match-friction-to-risk", "ladder"),
    ("2-4-never-make-people-babysit", "status-line"),
    ("2-5-show-the-work", "trace"),
    ("2-6-delegation-is-not-the-end-of-control", "controls"),
    ("2-7-every-action-has-a-way-back", "revert"),
    ("2-8-one-name-per-state", "labels"),
]


def iso_tile(cx: float, cy: float, sx: float = 28, sy: float = 16, stroke: str = "#e7e9ea") -> str:
    """Top + left + right faces of one isometric block."""
    x0, y0 = cx, cy
    x1, y1 = cx + sx, cy + sy * 0.5
    x2, y2 = cx, cy + sy
    x3, y3 = cx - sx, cy + sy * 0.5
    top = f"M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}L{x3:.1f} {y3:.1f}Z"
    left = f"M{x3:.1f} {y3:.1f}L{x2:.1f} {y2:.1f}L{x2:.1f} {y2 + sy:.1f}L{x3:.1f} {y3 + sy:.1f}Z"
    right = f"M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}L{x1:.1f} {y1 + sy:.1f}L{x0:.1f} {y0 + sy:.1f}Z"
    s = f'stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke="{stroke}" fill="#000000"'
    return (
        f'<path id="Tile_top" d="{top}" {s}/>\n'
        f'<path id="Tile_left" d="{left}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke="{stroke}" fill="#000000"/>\n'
        f'<path id="Tile_right" d="{right}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" stroke="{stroke}" fill="#000000"/>'
    )


def accent_paths(kind: str, stroke_hi: str, stroke_lo: str) -> str:
    if kind == "nameplate":
        return f'''
<path id="Actor" d="M248 118h48v12h-48z" stroke-width="1.2" stroke="{stroke_hi}" fill="#000000"/>
<path id="Path_main" d="M96 200 L168 168 L248 200 L320 168" stroke-width="1.2" stroke="{stroke_lo}" fill="none" stroke-linecap="round"/>
<path id="Accent" d="M252 124h32" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>'''
    if kind == "hex-vs-round":
        return f'''
<circle id="Actor" cx="118" cy="196" r="10" stroke-width="1.2" stroke="{stroke_lo}" fill="#000000"/>
<polygon id="Accent" points="298,186 308,191 308,201 298,206 288,201 288,191" stroke-width="1.2" stroke="{stroke_hi}" fill="#000000"/>
<path id="Path_main" d="M130 196 H276" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>'''
    if kind == "ladder":
        return f'''
<path id="Path_main" d="M88 248 V128" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>
<path id="Actor" d="M88 188h56 M88 158h72 M88 128h40" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>
<path id="Accent" d="M300 200 L268 184 L300 168" stroke-width="1.2" stroke="{stroke_hi}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'''
    if kind == "status-line":
        return f'''
<path id="Path_main" d="M72 210h256" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>
<path id="Actor" d="M80 206h96" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>
<path id="Accent" d="M296 200v20 M288 210h16" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>'''
    if kind == "trace":
        return f'''
<path id="Path_main" d="M96 220 L160 188 L224 220 L288 188" stroke-width="1.2" stroke="{stroke_lo}" fill="none" stroke-linecap="round"/>
<path id="Actor" d="M160 188v32 M224 220v24" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>
<path id="Accent" d="M288 188h40" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>'''
    if kind == "controls":
        return f'''
<rect id="Actor" x="248" y="172" width="72" height="40" rx="8" stroke-width="1.2" stroke="{stroke_hi}" fill="#000000"/>
<path id="Accent" d="M260 188h16 M284 188h16 M260 200h40" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>
<path id="Path_main" d="M120 200h116" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>'''
    if kind == "revert":
        return f'''
<path id="Path_main" d="M300 200c0-40-36-64-80-64s-80 24-80 64" stroke-width="1.2" stroke="{stroke_lo}" fill="none" stroke-linecap="round"/>
<path id="Actor" d="M148 200l-12-10v20z" stroke-width="1.2" stroke="{stroke_hi}" fill="#000000" stroke-linejoin="round"/>
<path id="Accent" d="M292 200h24" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>'''
    if kind == "labels":
        return f'''
<path id="Actor" d="M96 176h64 M96 196h48 M96 216h72" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round"/>
<path id="Accent" d="M248 176h88 M248 196h64 M248 216h96" stroke-width="1.2" stroke="{stroke_lo}" stroke-linecap="round"/>
<path id="Path_main" d="M168 196h72" stroke-width="1.2" stroke="{stroke_hi}" stroke-linecap="round" stroke-dasharray="4 6"/>'''
    return ""


def svg(theme: str, suffix: str, kind: str) -> str:
    if theme == "dark":
        stroke_hi, stroke_lo = "#e7e9ea", "#71767b"
    else:
        stroke_hi, stroke_lo = "#0f1419", "#536471"
    base = iso_tile(200, 108, stroke=stroke_lo)
    platform = iso_tile(200, 200, sx=120, sy=20, stroke=stroke_lo)
    acc = accent_paths(kind, stroke_hi, stroke_lo)
    return f'''<svg viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg">
<g id="Cover/{suffix}/{theme.title()}">
{platform}
{base}
{acc}
</g>
</svg>
'''


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for suffix, kind in PRINCIPLES:
        base = f"cover-{suffix}"
        for theme in ("dark", "light"):
            path = OUT / f"{base}-{theme}.svg"
            path.write_text(svg(theme, suffix, kind), encoding="utf-8")
            print("wrote", path.relative_to(ROOT))


if __name__ == "__main__":
    main()