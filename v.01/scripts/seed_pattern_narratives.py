#!/usr/bin/env python3
"""Seed data/pattern-narrative/*.json from content/guide.md (structure + existing copy)."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "content" / "guide.md"
OUT = ROOT / "data" / "pattern-narrative"

SLUG_ORDER = [
    "delegating-a-task",
    "plan-and-scope",
    "background-work-and-progress",
    "approval-ladder",
    "review-queue",
    "undo-and-revert-log",
    "errors-and-recovery",
    "identity-and-explainability",
    "memory-and-context",
    "many-agents",
    "design-system-for-agents",
]

GUIDE_NUM = {
    "delegating-a-task": "3.1",
    "plan-and-scope": "3.2",
    "background-work-and-progress": "3.3",
    "approval-ladder": "3.4",
    "review-queue": "3.5",
    "undo-and-revert-log": "3.6",
    "errors-and-recovery": "3.7",
    "identity-and-explainability": "3.8",
    "memory-and-context": "3.9",
    "many-agents": "3.10",
    "design-system-for-agents": "3.11",
}

NEXT = {
    "delegating-a-task": ("patterns/plan-and-scope/", "3.2 Plan and scope"),
    "plan-and-scope": ("patterns/background-work-and-progress/", "3.3 Background work and progress"),
    "background-work-and-progress": ("patterns/approval-ladder/", "3.4 Asking for approval: the approval ladder"),
    "approval-ladder": ("patterns/review-queue/", "3.5 Handing off the result: the review queue"),
    "review-queue": ("patterns/undo-and-revert-log/", "3.6 Undo and the revert log"),
    "undo-and-revert-log": ("patterns/errors-and-recovery/", "3.7 Errors and recovery"),
    "errors-and-recovery": ("patterns/identity-and-explainability/", "3.8 Identity, presence and explainability"),
    "identity-and-explainability": ("patterns/memory-and-context/", "3.9 Memory and context"),
    "memory-and-context": ("patterns/many-agents/", "3.10 Many agents: handoffs and conflicts"),
    "many-agents": ("patterns/design-system-for-agents/", "3.11 Your design system, read by agents"),
    "design-system-for-agents": ("state-vocabulary/", "State vocabulary and agent copy"),
}

TIMES = {
    "delegating-a-task": "Thu 10:40",
    "plan-and-scope": "Thu 10:41",
    "background-work-and-progress": "Thu 10:45",
    "approval-ladder": "Thu 12:10",
    "review-queue": "Thu 14:02",
    "undo-and-revert-log": "Fri 09:00",
    "errors-and-recovery": "Thu 12:40",
    "identity-and-explainability": "Thu 14:20",
    "memory-and-context": "Thu 14:25",
    "many-agents": "Thu 11:30",
}

DEMOS = {
    "delegating-a-task": ["d1"],
    "plan-and-scope": ["d2", "d2b"],
    "background-work-and-progress": ["d3", "d3b", "d3c"],
    "approval-ladder": ["d4", "d4b"],
    "review-queue": ["d5"],
    "undo-and-revert-log": ["d6"],
    "errors-and-recovery": ["d7"],
    "identity-and-explainability": ["d8", "d8b"],
    "memory-and-context": ["d9"],
    "many-agents": ["d10a", "d10b"],
    "design-system-for-agents": ["d11"],
}

TERM = {
    "approval-ladder": "Ladder",
    "plan-and-scope": "Scope",
    "background-work-and-progress": "Trace",
    "review-queue": "Queue",
    "undo-and-revert-log": "Revert",
    "errors-and-recovery": "Recovery",
    "identity-and-explainability": "Presence",
    "memory-and-context": "Memory",
    "many-agents": "Handoff",
    "design-system-for-agents": "Read",
}

LAYOUTS = ["scene", "prose", "statement", "quote", "stat", "prose"]

STICKY_DEMO = {
    "approval-ladder": "d4",
    "background-work-and-progress": "d3",
    "plan-and-scope": "d2",
}


def split_guide_chunks(text: str) -> dict[str, str]:
    chunks: dict[str, str] = {}
    for m in re.finditer(r"^### (3\.\d+) [^\n]+\n(.*?)(?=^### 3\.\d+|\Z)", text, re.MULTILINE | re.DOTALL):
        chunks[m.group(1)] = m.group(2).strip()
    return chunks


def first_para(chunk: str) -> str:
    lines = [ln.strip() for ln in chunk.split("\n") if ln.strip() and not ln.startswith("---")]
    paras: list[str] = []
    cur: list[str] = []
    for ln in lines:
        if ln.startswith("**") and ln.endswith("**") and ":" in ln:
            if cur:
                paras.append(" ".join(cur))
                cur = []
            continue
        if ln.startswith("####"):
            if cur:
                paras.append(" ".join(cur))
                cur = []
            continue
        if ln.startswith("- "):
            if cur:
                paras.append(" ".join(cur))
                cur = []
            continue
        cur.append(ln)
    if cur:
        paras.append(" ".join(cur))
    return paras[0] if paras else ""


def extract_when(chunk: str) -> str:
    m = re.search(r"\*\*When to use:\*\*\s*(.+?)(?:\n\n|\n\*\*)", chunk, re.DOTALL)
    return m.group(1).strip().replace("\n", " ") if m else ""


def extract_bullets_after(chunk: str, label: str) -> list[str]:
    m = re.search(rf"\*\*{re.escape(label)}[^*]*\*\*\s*\n(.*?)(?=\n\*\*|\Z)", chunk, re.DOTALL)
    if not m:
        return []
    block = m.group(1)
    items = re.findall(r"^- \*\*(.+?)\*\*\.?\s*(.+)$", block, re.MULTILINE)
    if items:
        return [f"**{t.strip()}** {d.strip()}" for t, d in items]
    return [ln[2:].strip() for ln in block.splitlines() if ln.startswith("- ")]


def extract_do_dont(chunk: str) -> dict[str, list[str]]:
    do = extract_bullets_after(chunk, "Do")
    dont = extract_bullets_after(chunk, "Don't")
    return {"do": do, "dont": dont}


def extract_copy_lines(chunk: str) -> list[str]:
    m = re.search(r"\*\*Example copy\*\*\s*\n(.*?)(?=\n\*\*Do\*\*|\n\*\*Seen|\Z)", chunk, re.DOTALL)
    if not m:
        return []
    return [ln[2:].strip() for ln in m.group(1).splitlines() if ln.startswith("- ")]


def extract_states_line(chunk: str) -> str:
    m = re.search(r"\*\*States[^*]*\*\*:?\s*(.+?)(?:\n\n|\n\*\*)", chunk, re.DOTALL)
    if m:
        return m.group(1).strip().replace("\n", " ")
    m2 = re.search(r"\*\*States per[^*]*\*\*:?\s*(.+?)(?:\n\n|\n\*\*)", chunk, re.DOTALL)
    return m2.group(1).strip().replace("\n", " ") if m2 else ""


def anatomy_from_guide(chunk: str) -> list[dict[str, str]]:
    m = re.search(r"\*\*Anatomy[^*]*\*\*\s*\n(.*?)(?=\n\*\*States|\n\*\*Example|\n\*\*Do\*\*|\Z)", chunk, re.DOTALL)
    if not m:
        return []
    rows = []
    for ln in m.group(1).splitlines():
        bm = re.match(r"^- \*\*(.+?)\.\*\*\s*(.+)$", ln.strip())
        if bm:
            rows.append({"part": bm.group(1).strip(), "desc": bm.group(2).strip()})
    return rows


def transition_line(slug: str, chunk: str) -> str:
    if slug in NEXT:
        nhref, nlabel = NEXT[slug]
        return f"Next in Ana's week: {nlabel.split(' ', 1)[-1]}."
    return first_para(chunk)


def build_sections(slug: str, chunk: str, demos: list[str]) -> list[dict]:
    opening = first_para(chunk)
    paras = [opening] if opening else []
    extra = [p for p in re.split(r"\n\n+", chunk) if p.strip() and not p.strip().startswith("**") and not p.strip().startswith("- ") and not p.strip().startswith("####")]
    for p in extra[1:3]:
        clean = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", p.strip())
        clean = re.sub(r"\s+", " ", clean)
        if clean and clean not in paras and len(clean) > 40:
            paras.append(clean[:500])
    sections: list[dict] = []
    layout = LAYOUTS[0]
    beat_id = "open"
    sections.append(
        {
            "type": "beat",
            "id": beat_id,
            "layout": "scene",
            "scene_rule": True,
            "time": TIMES.get(slug),
            "title": "Where we are",
            "statement": paras[0] if paras else None,
            "paragraphs": paras[1:2] if len(paras) > 1 else [],
        }
    )
    bullets = extract_bullets_after(chunk, "Anatomy")[:6]
    if bullets:
        sections.append(
            {
                "type": "beat",
                "id": "pattern",
                "layout": "prose",
                "title": "What this pattern covers",
                "paragraphs": [bullets[0][:200]] if bullets else [],
                "bullets": bullets[:5],
            }
        )
    demo_slots = {
        "d1": "delegate",
        "d2": "plan",
        "d2b": "budget",
        "d3": "background",
        "d3b": "steering",
        "d3c": "outside",
        "d4": "ladder",
        "d4b": "question",
        "d5": "queue",
        "d6": "log",
        "d7": "recovery",
        "d8": "identity",
        "d8b": "marker",
        "d9": "memory",
        "d10a": "handoff",
        "d10b": "conflict",
        "d11": "docs",
    }
    for i, d in enumerate(demos):
        sections.append(
            {
                "type": "demo",
                "id": d,
                "slot": demo_slots.get(d, d),
                "layout": "split" if i == 0 and slug in STICKY_DEMO else "full",
                "intro_statement": paras[0][:120] if i == 0 and slug in STICKY_DEMO else None,
            }
        )
    when = extract_when(chunk)
    sections.append(
        {
            "type": "cheat_sheet",
            "title": "Cheat sheet",
            "use_when": when,
            "anatomy": anatomy_from_guide(chunk),
            "states": extract_states_line(chunk),
            "copy_examples": extract_copy_lines(chunk)[:8],
        }
    )
    primary = demos[0] if demos else None
    if primary:
        sections.append(
            {"type": "inspector", "demo": primary, "slot": demo_slots.get(primary, primary), "panel": "anatomy", "heading": "Anatomy in the demo"}
        )
    return sections


def main() -> None:
    guide = GUIDE.read_text(encoding="utf-8")
    chunks = split_guide_chunks(guide)
    OUT.mkdir(parents=True, exist_ok=True)
    for slug in SLUG_ORDER:
        if slug == "approval-ladder" and (OUT / "approval-ladder.json").is_file():
            data = json.loads((OUT / "approval-ladder.json").read_text(encoding="utf-8"))
            data.setdefault("form", {})
            data["form"].update(
                {
                    "sticky": "demo",
                    "sticky_demo": "d4",
                    "term_callout": TERM.get(slug),
                }
            )
            for i, sec in enumerate(data.get("sections", [])):
                if sec.get("type") == "beat" and not sec.get("id"):
                    sec["id"] = f"beat-{i}"
            (OUT / f"{slug}.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            continue
        num = GUIDE_NUM[slug]
        chunk = chunks.get(num, "")
        demos = DEMOS[slug]
        nhref, nlabel = NEXT[slug]
        payload = {
            "slug": slug,
            "demos": demos,
            "form": {
                "sticky": "demo" if slug in STICKY_DEMO else "cover",
                "sticky_demo": STICKY_DEMO.get(slug),
                "term_callout": TERM.get(slug),
            },
            "contrast": extract_do_dont(chunk),
            "transition": {
                "text": transition_line(slug, chunk),
                "next_href": nhref,
                "next_label": nlabel,
            },
            "sections": build_sections(slug, chunk, demos),
        }
        if not payload["contrast"]["do"]:
            payload["contrast"] = {"do": ["See the whole guide chapter for Do and Don't."], "dont": []}
        (OUT / f"{slug}.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(SLUG_ORDER)} narratives to {OUT}")


if __name__ == "__main__":
    main()