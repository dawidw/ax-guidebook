#!/usr/bin/env python3
"""Retokenize cover SVG strokes/fills to Figma AX V2 colors (no opacity)."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "assets" / "covers-v2"

DARK_REPL = [
    (re.compile(r'stroke="#5B5D64"'), 'stroke="#71767b"'),
    (re.compile(r'fill="#5B5D64"'), 'fill="#71767b"'),
    (re.compile(r'stroke="#29292D"'), 'stroke="#2f3336"'),
    (re.compile(r'fill="#29292D"'), 'fill="#2f3336"'),
    (re.compile(r'fill="#08090A"'), 'fill="#000000"'),
    (re.compile(r'stroke="white"'), 'stroke="#e7e9ea"'),
    (re.compile(r'fill="white"'), 'fill="#e7e9ea"'),
]

LIGHT_REPL = [
    (re.compile(r'stroke="#8A8D95"'), 'stroke="#536471"'),
    (re.compile(r'fill="#8A8D95"'), 'fill="#536471"'),
    (re.compile(r'stroke="#5B5D64"'), 'stroke="#536471"'),
    (re.compile(r'fill="#5B5D64"'), 'fill="#536471"'),
    (re.compile(r'stroke="#29292D"'), 'stroke="#cfd9de"'),
    (re.compile(r'fill="#29292D"'), 'fill="#cfd9de"'),
    (re.compile(r'fill="#0A0A0B"'), 'fill="#0f1419"'),
    (re.compile(r'stroke="white"'), 'stroke="#0f1419"'),
    (re.compile(r'fill="white"'), 'fill="#ffffff"'),
    (re.compile(r'fill="#08090A"'), 'fill="#ffffff"'),
]


def retokenize(text: str, dark: bool) -> str:
    for pat, repl in (DARK_REPL if dark else LIGHT_REPL):
        text = pat.sub(repl, text)
    return text


def main() -> None:
    for path in sorted(DIR.glob("*.svg")):
        dark = path.name.endswith("-dark.svg")
        light = path.name.endswith("-light.svg")
        if not dark and not light:
            continue
        raw = path.read_text(encoding="utf-8")
        out = retokenize(raw, dark)
        if out != raw:
            path.write_text(out, encoding="utf-8")
            print("updated", path.name)


if __name__ == "__main__":
    main()