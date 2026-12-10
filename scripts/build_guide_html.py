#!/usr/bin/env python3
"""Generate guide body HTML from /cursor/stores/self/guide.md (exact text)."""
from __future__ import annotations

import html
import re
from pathlib import Path

GUIDE = Path("/cursor/stores/self/guide.md")
OUT = Path(__file__).resolve().parents[1] / "guide-body.html"

SKIP_START = "## Appendix for the developer"
HERO_START = "## Hero"
HOW_START = "## How to read"

GUIDE_LABELS = frozenset(
    {
        "When to use",
        "Anatomy",
        "Anatomy of an approval card",
        "States",
        "Example copy",
        "Example copy (for your docs site)",
        "Do",
        "Don't",
    }
)


def md_inline(text: str) -> str:
    text = html.escape(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        r'<a href="\2" rel="noopener noreferrer">\1</a>',
        text,
    )
    text = text.replace("**Proposal**", '<span class="label proposal">Proposal</span>')
    return text


def parse_table(lines: list[str]) -> str:
    rows = [l.strip() for l in lines if l.strip() and not re.match(r"^\|[-:\s|]+\|$", l.strip())]
    if not rows:
        return ""
    out = ['<div class="table-wrap"><table class="data-table">']
    for i, row in enumerate(rows):
        cells = [c.strip() for c in row.strip("|").split("|")]
        tag = "th" if i == 0 else "td"
        if i == 0:
            out.append("<thead><tr>")
            for c in cells:
                out.append(f"<th scope=\"col\">{md_inline(c)}</th>")
            out.append("</tr></thead><tbody>")
        else:
            out.append("<tr>")
            for j, c in enumerate(cells):
                scope = ' scope="row"' if j == 0 else ""
                out.append(f"<td{scope}>{md_inline(c)}</td>")
            out.append("</tr>")
    out.append("</tbody></table></div>")
    return "\n".join(out)


def section_id(title: str, level: int) -> str:
    t = title.strip().lower()
    m = re.match(r"^3\.(\d+)\s+(.+)", t)
    if m:
        slug = re.sub(r"[^a-z0-9]+", "-", m.group(2)).strip("-")
        return f"pattern-{m.group(1)}-{slug}"[:48]
    mapping = {
        "how to read this guide": "how-to-read",
        "1. what ax is": "what-ax",
        "2. principles": "principles",
        "3. patterns along the flow": "patterns-intro",
        "4. state vocabulary and agent copy": "state-vocabulary",
        "5. pre-ship checklist": "checklist",
        "6. state of the market": "market",
        "closing": "closing",
        "sources": "sources",
    }
    for k, v in mapping.items():
        if t.startswith(k) or t == k:
            return v
    if t.startswith("4.1"):
        return "state-names"
    if t.startswith("4.2"):
        return "agent-copy"
    if t.startswith("the short version"):
        return "market-short"
    if t.startswith("what repeats"):
        return "market-repeats"
    if t.startswith("where systems disagree"):
        return "market-disagree"
    if t.startswith("gaps i could not"):
        return "market-gaps"
    if t.startswith("full list checked"):
        return "market-list"
    slug = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    if level == 3 and t.startswith("2."):
        return "principle-" + re.sub(r"^2\.\d+\s*", "", t).replace(" ", "-")[:40]
    return slug[:56] or "section"


def guide_label_html(line: str) -> str | None:
    stripped = line.strip()
    m = re.match(r"^\*\*(.+?)\*\*:?\s*$", stripped)
    if not m:
        return None
    label = m.group(1)
    if label in GUIDE_LABELS:
        return f'<h4 class="guide-label">{md_inline(label)}</h4>'
    return None


def is_proposal_section(block: str) -> bool:
    head = block[:400].lower()
    return "(proposal)" in head or "**status:** proposal" in head or "sub pattern:" in head and "proposal" in head


def render_checklist(lines: list[str]) -> str:
    out = ['<form class="checklist-form" id="checklist-form" aria-labelledby="checklist-heading">']
    group = None
    for line in lines:
        if line.startswith("**") and line.endswith("**"):
            if group:
                out.append("</fieldset>")
            group = line.strip("*")
            out.append(f'<fieldset class="checklist-group"><legend>{md_inline(group)}</legend>')
        elif line.startswith("- [ ]"):
            text = line[5:].strip()
            cid = re.sub(r"[^a-z0-9]+", "-", text.lower())[:60]
            out.append(
                f'<label class="check-item"><input type="checkbox" name="{html.escape(cid)}" data-checklist />'
                f"<span>{md_inline(text)}</span></label>"
            )
    if group:
        out.append("</fieldset>")
    out.append("</form>")
    return "\n".join(out)


def convert(guide: str) -> str:
    # Trim at appendix
    if SKIP_START in guide:
        guide = guide.split(SKIP_START)[0]
    # Start after hero block
    if HOW_START in guide:
        guide = guide.split(HOW_START, 1)[1]
        guide = HOW_START + guide

    lines = guide.splitlines()
    out: list[str] = []
    i = 0
    in_table = False
    table_lines: list[str] = []
    checklist = False
    checklist_lines: list[str] = []

    while i < len(lines):
        line = lines[i]
        if line.strip() == "---":
            i += 1
            continue
        if line.startswith("# ") and not line.startswith("##"):
            i += 1
            continue
        if line.startswith("## Hero"):
            while i < len(lines) and not lines[i].startswith("## How"):
                i += 1
            continue

        if line.startswith("|"):
            in_table = True
            table_lines.append(line)
            i += 1
            continue
        elif in_table:
            out.append(parse_table(table_lines))
            in_table = False
            table_lines = []

        if line.startswith("## 5. Pre-ship checklist"):
            checklist = True
            out.append('<section class="chapter" id="checklist">')
            out.append('<p class="chapter-label">5. Pre-ship checklist</p>')
            out.append('<h2 id="checklist-heading">Pre-ship checklist</h2>')
            i += 1
            while i < len(lines) and not lines[i].startswith("## 6."):
                checklist_lines.append(lines[i])
                i += 1
            # skip intro line already in checklist_lines
            intro = [l for l in checklist_lines if l.strip() and not l.startswith("- [") and not l.startswith("**")]
            for para in intro:
                if para.strip():
                    out.append(f"<p>{md_inline(para.strip())}</p>")
            out.append(render_checklist([l for l in checklist_lines if l.startswith("**") or l.startswith("- [")]))
            out.append("</section>")
            checklist = False
            checklist_lines = []
            continue

        if line.startswith("## "):
            title = line[3:].strip()
            sid = section_id(title, 2)
            proposal = False
            out.append(f'<section class="chapter" id="{sid}">')
            label = title if re.match(r"^\d+\.", title) else title
            out.append(f'<p class="chapter-label">{md_inline(label)}</p>')
            if title in ("Closing", "Sources"):
                out.append(f'<h2 id="{sid}-heading">{md_inline(title)}</h2>')
            elif re.match(r"^\d+\.", title):
                short = re.sub(r"^\d+\.\s*", "", title)
                out.append(f'<h2 id="{sid}-heading">{md_inline(short)}</h2>')
            else:
                out.append(f'<h2 id="{sid}-heading">{md_inline(title)}</h2>')
            i += 1
            continue

        if line.startswith("### "):
            title = line[4:].strip()
            sid = section_id(title, 3)
            proposal = is_proposal_section(title)
            badge = ' <span class="label proposal">Proposal</span>' if proposal else ""
            if re.match(r"^3\.\d+", title):
                num = re.match(r"^(3\.\d+)", title).group(1)
                name = title.split(" ", 1)[1] if " " in title else title
                out.append(f'<article class="pattern" id="{sid}">')
                out.append(f'<h3 class="pattern-title"><span class="pattern-num">{num}</span> {md_inline(name)}{badge}</h3>')
            elif title.startswith("2."):
                out.append(f'<article class="principle" id="{sid}">')
                out.append(f"<h3>{md_inline(title)}</h3>")
            else:
                out.append(f'<div class="subsection" id="{sid}">')
                out.append(f"<h3>{md_inline(title)}{badge}</h3>")
            i += 1
            continue

        if line.startswith("#### "):
            title = line[5:].strip()
            badge = ""
            if "(proposal)" in title.lower():
                title = re.sub(r"\s*\(proposal\)\s*", "", title, flags=re.I)
                badge = ' <span class="label proposal">Proposal</span>'
            out.append(f"<h4>{md_inline(title)}{badge}</h4>")
            i += 1
            continue

        if line.strip().startswith(">"):
            parts = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                parts.append(lines[i].strip().lstrip(">").strip())
                i += 1
            out.append(f'<blockquote><p>{md_inline(" ".join(parts))}</p></blockquote>')
            continue

        if line.strip().startswith("- "):
            out.append("<ul>")
            while i < len(lines) and lines[i].strip().startswith("- "):
                out.append(f"<li>{md_inline(lines[i].strip()[2:])}</li>")
                i += 1
            out.append("</ul>")
            continue

        if re.match(r"^\d+\.\s", line.strip()):
            out.append("<ol>")
            while i < len(lines) and re.match(r"^\d+\.\s", lines[i].strip()):
                item = re.sub(r"^\d+\.\s*", "", lines[i].strip())
                out.append(f"<li>{md_inline(item)}</li>")
                i += 1
            out.append("</ol>")
            continue

        if line.startswith("**Illustration:**"):
            ill = line.replace("**Illustration:**", "").strip()
            out.append(f'<p class="illustration-note"><strong>Illustration:</strong> {md_inline(ill)}</p>')
            i += 1
            continue

        if line.startswith("**Seen in:**") or line.startswith("**Status:**"):
            out.append(f"<p class=\"meta-line\">{md_inline(line)}</p>")
            i += 1
            continue

        if line.strip() == "":
            i += 1
            continue

        label = guide_label_html(line)
        if label:
            out.append(label)
            i += 1
            continue

        stripped = line.strip()
        if stripped.startswith("**When to use:**"):
            rest = stripped.replace("**When to use:**", "", 1).strip()
            out.append('<h4 class="guide-label">When to use</h4>')
            if rest:
                out.append(f"<p>{md_inline(rest)}</p>")
            i += 1
            continue
        if stripped.startswith("**States:**"):
            rest = stripped.replace("**States:**", "", 1).strip()
            out.append('<h4 class="guide-label">States</h4>')
            if rest:
                out.append(f"<p>{md_inline(rest)}</p>")
            i += 1
            continue

        # Animate closing tags for pattern/principle articles on next header
        if line.startswith("---"):
            i += 1
            continue

        out.append(f"<p>{md_inline(line.strip())}</p>")
        i += 1

    text = "\n".join(out)
    # Close open articles (pattern/principle) - simple pass
    open_count = text.count('<article class="pattern"') + text.count('<article class="principle"')
    close_count = text.count("</article>")
    for _ in range(open_count - close_count):
        text += "\n</article>"
    open_div = text.count('<div class="subsection"')
    close_div = text.count('</div>')
    # subsection divs are closed on h3 - skip
    return text


def main() -> None:
    guide = GUIDE.read_text(encoding="utf-8")
    body = convert(guide)
    OUT.write_text(body, encoding="utf-8")
    print(f"Wrote {OUT} ({len(body)} chars)")


if __name__ == "__main__":
    main()