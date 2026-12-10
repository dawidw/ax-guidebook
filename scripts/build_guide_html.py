#!/usr/bin/env python3
"""Generate guide body HTML from /cursor/stores/self/guide.md (exact text)."""
from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "content" / "guide.md"
if not GUIDE.is_file():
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

COLON_LABELS = GUIDE_LABELS | frozenset({"Rule", "Why it matters", "Example"})

BOLD_TERM_LIST_ITEM = re.compile(r"^\*\*(.+?)\*\*\.?\s+(.+)$", re.DOTALL)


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


def render_def_list(items: list[tuple[str, str]]) -> str:
    parts = ['<div class="guide-def-list">']
    for term, desc in items:
        term_clean = term.strip()
        if term_clean.endswith(":"):
            term_clean = term_clean[:-1]
        if not term_clean.endswith("."):
            term_clean += "."
        parts.append(
            f'<div class="guide-def-item"><p class="guide-def-term">{html.escape(term_clean)}</p>'
            f'<p class="guide-def-desc">{md_inline(desc)}</p></div>'
        )
    parts.append("</div>")
    return "\n".join(parts)


def parse_colon_lead(stripped: str) -> tuple[str, str] | None:
    m = re.match(r"^\*\*(.+?):\*\*\s*(.*)$", stripped)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    return None


def parse_bold_term_paragraph(stripped: str) -> tuple[str, str] | None:
    if re.match(r"^\*\*\d+\.", stripped):
        return None
    m = re.match(r"^\*\*(.+?)\*\*\.?\s+(.+)$", stripped)
    if not m:
        return None
    term = m.group(1).strip()
    if term.endswith(":"):
        return None
    return term, m.group(2).strip()


def standalone_bold_heading(stripped: str) -> str | None:
    m = re.match(r"^\*\*(.+?)\*\*:?\s*$", stripped)
    if not m:
        return None
    label = m.group(1).strip()
    if label in GUIDE_LABELS:
        return None
    if re.match(r"^\d+\.", label):
        return None
    return label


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
    open_article: str | None = None
    open_subsection = False
    open_chapter = False
    pattern_lead_pending = False

    def close_article() -> None:
        nonlocal open_article, pattern_lead_pending
        if open_article:
            out.append("</article>")
            open_article = None
            pattern_lead_pending = False

    def close_subsection() -> None:
        nonlocal open_subsection
        if open_subsection:
            out.append("</div>")
            open_subsection = False

    def close_chapter() -> None:
        nonlocal open_chapter
        close_article()
        close_subsection()
        if open_chapter:
            out.append("</section>")
            open_chapter = False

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
            close_chapter()
            checklist = True
            open_chapter = True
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
            close_chapter()
            checklist = False
            checklist_lines = []
            continue

        if line.startswith("## "):
            close_chapter()
            title = line[3:].strip()
            sid = section_id(title, 2)
            proposal = False
            open_chapter = True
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
            close_article()
            close_subsection()
            title = line[4:].strip()
            sid = section_id(title, 3)
            proposal = is_proposal_section(title)
            badge = ' <span class="label proposal">Proposal</span>' if proposal else ""
            if re.match(r"^3\.\d+", title):
                num = re.match(r"^(3\.\d+)", title).group(1)
                name = title.split(" ", 1)[1] if " " in title else title
                open_article = "pattern"
                pattern_lead_pending = True
                out.append(f'<article class="pattern" id="{sid}">')
                out.append(f'<h3 class="pattern-title"><span class="pattern-num">{num}</span> {md_inline(name)}{badge}</h3>')
            elif title.startswith("2."):
                open_article = "principle"
                out.append(f'<article class="principle" id="{sid}">')
                out.append(f"<h3>{md_inline(title)}</h3>")
            else:
                open_subsection = True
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
            raw_items: list[str] = []
            while i < len(lines) and lines[i].strip().startswith("- "):
                raw_items.append(lines[i].strip()[2:])
                i += 1
            def_items: list[tuple[str, str]] = []
            plain_items: list[str] = []
            for raw in raw_items:
                m = BOLD_TERM_LIST_ITEM.match(raw.strip())
                if m and not m.group(1).strip().endswith(":"):
                    def_items.append((m.group(1).strip(), m.group(2).strip()))
                else:
                    plain_items.append(raw)
            if def_items:
                out.append(render_def_list(def_items))
            if plain_items:
                out.append("<ul>")
                for raw in plain_items:
                    out.append(f"<li>{md_inline(raw)}</li>")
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

        colon = parse_colon_lead(stripped)
        if colon and colon[0] in COLON_LABELS:
            label, rest = colon
            out.append(f'<h4 class="guide-label">{md_inline(label)}</h4>')
            if rest:
                out.append(f"<p>{md_inline(rest)}</p>")
            i += 1
            continue

        alone = standalone_bold_heading(stripped)
        if alone:
            out.append(f'<h4 class="guide-label">{md_inline(alone)}</h4>')
            i += 1
            continue

        bold_para = parse_bold_term_paragraph(stripped)
        if bold_para:
            term, rest = bold_para
            out.append(f'<h4 class="guide-label">{md_inline(term)}</h4>')
            out.append(f"<p>{md_inline(rest)}</p>")
            i += 1
            continue

        # Animate closing tags for pattern/principle articles on next header
        if line.startswith("---"):
            i += 1
            continue

        para = line.strip()
        if open_article == "pattern" and pattern_lead_pending:
            out.append(f'<p class="pattern-opening">{md_inline(para)}</p>')
            pattern_lead_pending = False
        else:
            out.append(f"<p>{md_inline(para)}</p>")
        i += 1

    close_chapter()
    return "\n".join(out)


def main() -> None:
    guide = GUIDE.read_text(encoding="utf-8")
    body = convert(guide)
    OUT.write_text(body, encoding="utf-8")
    print(f"Wrote {OUT} ({len(body)} chars)")


if __name__ == "__main__":
    main()