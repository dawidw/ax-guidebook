"""Server-render Kettlewick demo stages from archived figma-export HTML."""
from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIGMA_EXPORT = ROOT / "v.01" / "figma-export"

DEMO_FILES: dict[str, str] = {
    "d1": "d1-delegate.html",
    "d2": "d2-plan.html",
    "d2b": "d2b-budget.html",
    "d3": "d3-background.html",
    "d3b": "d3b-steering.html",
    "d3c": "d3c-outside-window.html",
    "d4": "d4-approval-ladder.html",
    "d4b": "d4b-question.html",
    "d5": "d5-review-queue.html",
    "d6": "d6-revert-log.html",
    "d7": "d7-recovery.html",
    "d8": "d8-identity.html",
    "d8b": "d8b-ai-marker.html",
    "d9": "d9-memory.html",
    "d10a": "d10a-handoff.html",
    "d10b": "d10b-conflict.html",
    "d11": "d11-design-system.html",
    "d12": "d12-state-vocabulary.html",
    "d13": "d13-agent-copy.html",
}

_EMPTY_DEMO_RE = re.compile(
    r'<div\s+class="demo-stage kw-stage"\s+id="demo-([a-z0-9]+)"\s+data-demo="\1"\s*></div>',
    re.I,
)

_MOUNTED_DEMO_RE = re.compile(
    r'<div\s+class="demo-stage kw-stage"\s+id="demo-([a-z0-9]+)"\s+data-demo="\1"[^>]*>',
    re.I,
)


@lru_cache(maxsize=64)
def demo_body_html(demo_id: str) -> str:
    """Return the figma-export body fragment for a demo id."""
    rel = DEMO_FILES.get(demo_id)
    if not rel:
        return ""
    path = FIGMA_EXPORT / rel
    if not path.is_file():
        return ""
    text = path.read_text(encoding="utf-8")
    body_m = re.search(r"<body[^>]*>(.*)</body>", text, re.DOTALL | re.I)
    if not body_m:
        return ""
    body = body_m.group(1).strip()
    # Poster HTML is a single .kw-stage root; tag it for the page slot.
    body = re.sub(
        r'^<div class="kw-stage([^"]*)"',
        (
            f'<div class="demo-stage kw-stage\\1" id="demo-{demo_id}" '
            f'data-demo="{demo_id}" data-server-rendered="true"'
        ),
        body,
        count=1,
    )
    return body


def demo_slot_html(demo_id: str) -> str:
    inner = demo_body_html(demo_id)
    if not inner:
        return (
            f'<div class="demo-stage kw-stage demo-stage--missing" '
            f'id="demo-{demo_id}" data-demo="{demo_id}">'
            f"<p class=\"ax-demo-missing\">Demo {demo_id} is not available.</p></div>"
        )
    return inner


def inject_server_rendered_demos(html: str) -> str:
    """Replace empty demo mount points with static Kettlewick stage HTML."""

    def repl(m: re.Match[str]) -> str:
        return demo_slot_html(m.group(1))

    return _EMPTY_DEMO_RE.sub(repl, html)


def inject_site_dir(site_dir: Path) -> list[str]:
    """Walk built HTML and inject demos. Returns warning strings."""
    warnings: list[str] = []
    for path in sorted(site_dir.rglob("*.html")):
        original = path.read_text(encoding="utf-8")
        if 'class="demo-stage kw-stage"' not in original:
            continue
        updated = inject_server_rendered_demos(original)
        if updated != original:
            path.write_text(updated, encoding="utf-8")
        missing = re.findall(
            r'<div class="demo-stage kw-stage" id="demo-([^"]+)" data-demo="\1"\s*></div>',
            updated,
        )
        for demo_id in missing:
            warnings.append(f"{path.relative_to(site_dir)}: empty demo {demo_id}")
    return warnings