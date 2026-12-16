#!/usr/bin/env python3
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
guide = (ROOT / "content" / "guide.md").read_text(encoding="utf-8")
guide_words = len(re.findall(r"\w+", guide))
html = (ROOT / "_site" / "full" / "index.html").read_text(encoding="utf-8")
text = re.sub(r"<[^>]+>", " ", html)
main_m = re.search(r'class="guide-body-full"[^>]*>(.*)</div>\s*</article>', html, re.S)
body = main_m.group(1) if main_m else text
full_words = len(re.findall(r"\w+", body))
print(f"guide.md words: {guide_words}")
print(f"/full/ body words: {full_words}")
print(f"delta: {guide_words - full_words}")