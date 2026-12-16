#!/usr/bin/env python3
"""Regenerate figma-export/*.html from polished in-page demos (runs generate_posters.mjs)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "generate_posters.mjs"


def main() -> None:
    rc = subprocess.call(["node", str(SCRIPT)], cwd=ROOT)
    if rc != 0:
        sys.exit(rc)


if __name__ == "__main__":
    main()