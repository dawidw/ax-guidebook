#!/usr/bin/env python3
"""Serve _site under /ax-guidebook/ like GitHub Pages production."""
from __future__ import annotations

import http.server
import socketserver
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
BASE = "/ax-guidebook"


class PreviewHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE.parent), **kwargs)

    def translate_path(self, path: str) -> str:
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path in ("", "/"):
            path = BASE + "/"
        elif path == BASE:
            path = BASE + "/"
        if not path.startswith(BASE + "/"):
            return str(SITE.parent / ".noop-missing")
        rel = path[len(BASE) :].lstrip("/")
        target = SITE / rel if rel else SITE / "index.html"
        if target.is_dir():
            target = target / "index.html"
        return str(target)

    def log_message(self, fmt: str, *args) -> None:
        if args and str(args[0]).startswith("GET /ax-guidebook"):
            super().log_message(fmt, *args)


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    if not SITE.is_dir():
        print(f"Missing {SITE}; run python3 scripts/build_site.py first", file=sys.stderr)
        raise SystemExit(1)
    with socketserver.TCPServer(("127.0.0.1", port), PreviewHandler) as httpd:
        print(f"Preview: http://127.0.0.1:{port}{BASE}/")
        httpd.serve_forever()


if __name__ == "__main__":
    main()