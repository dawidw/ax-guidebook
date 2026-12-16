#!/usr/bin/env python3
"""Build multi-page static site from content/guide.md and templates/."""
from __future__ import annotations

import html as html_lib
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ILLUSTRATION_TO_COVER = {
    "hero-shared-workbench": "cover-hero",
    "3-1-delegating-a-task": "cover-3-1-delegating-a-task",
    "3-2-plan-and-scope": "cover-3-2-plan-and-scope",
    "3-3-background-work-and-progress": "cover-3-3-background-work-and-progress",
    "3-4-approval-ladder": "cover-3-4-approval-ladder",
    "3-5-review-queue": "cover-3-5-review-queue",
    "3-6-undo-revert-log": "cover-3-6-undo-revert-log",
    "3-7-errors-and-recovery": "cover-3-7-errors-and-recovery",
    "3-8-identity-presence-explainability": "cover-3-8-identity-presence-explainability",
    "3-9-memory-and-context": "cover-3-9-memory-and-context",
    "3-10-many-agents-handoffs-conflicts": "cover-3-10-many-agents-handoffs-conflicts",
    "3-11-design-system-read-by-agents": "cover-3-11-design-system-read-by-agents",
    "4-state-vocabulary": "cover-4-state-vocabulary",
}


def cover_base(illustration_id: str | None) -> str | None:
    if not illustration_id:
        return None
    return ILLUSTRATION_TO_COVER.get(illustration_id, f"cover-{illustration_id}")


from jinja2 import Environment, FileSystemLoader, select_autoescape
from markupsafe import Markup

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "content" / "guide.md"
OUT = ROOT / "_site"
TEMPLATES = ROOT / "site" / "templates"
STATIC = ROOT / "site" / "static"

sys.path.insert(0, str(ROOT / "scripts"))
from ax_build.demos import inject_demo_html_into_narrative, inject_site_dir  # noqa: E402
from ax_build.principle_wireframes import compare_frames  # noqa: E402
from ax_build.illustrations import (  # noqa: E402
    ana_portrait,
    hero_illustration,
    pattern_image,
    pattern_image_for_slug,
    principle_image,
)
from build_guide_html import convert, md_inline  # noqa: E402
from editorial_rhythm import (  # noqa: E402
    enrich_sections_editorial,
    selfcheck_two_tone_renderer,
    statement_two_tone_html,
    two_tone_spacing_errors,
)

PATTERN_RAIL_SHORT: dict[str, str] = {
    "delegating-a-task": "Delegate",
    "plan-and-scope": "Plan",
    "background-work-and-progress": "Background",
    "approval-ladder": "Approval",
    "review-queue": "Review",
    "undo-and-revert-log": "Undo",
    "errors-and-recovery": "Errors",
    "identity-and-explainability": "Identity",
    "memory-and-context": "Memory",
    "many-agents": "Many agents",
    "design-system-for-agents": "DS for agents",
}

PATTERN_SLUGS = [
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


def pattern_desk_preview(slug: str) -> dict[str, str | bool]:
    try:
        idx = PATTERN_SLUGS.index(slug) + 1
        number = f"3.{idx}"
    except ValueError:
        return {"src": "", "has_file": False, "number": ""}
    src, has_file = pattern_image_for_slug(slug, number)
    return {"src": src, "has_file": has_file, "number": number}


def pattern_desk_preview_src(slug: str) -> str | None:
    preview = pattern_desk_preview(slug)
    return preview["src"] or None


def pattern_time_by_slug() -> dict[str, str]:
    times: dict[str, str] = {}
    for row in ANA_TIMELINE:
        if row.get("aside"):
            continue
        times[row["slug"]] = row["time"]
    return times


def pattern_desk_placeholder_label(slug: str) -> str:
    try:
        idx = PATTERN_SLUGS.index(slug) + 1
    except ValueError:
        return "Pattern illustration"
    return f"Pattern 3.{idx}"


AX_CHANGES = [
    (
        "Time stretches.",
        "A click used to produce a result in a moment. A delegated task can take minutes or hours, and the person leaves. Ana hands off at 10:40 and goes to another tab.",
    ),
    (
        "Authorship splits.",
        "Something changed in your document, your repo or your calendar. Who did it, on whose behalf, and why? In Ana's CRM the answer can be an agent she started this morning, or her colleague Tom.",
    ),
    (
        "You supervise instead of steer.",
        "People do not operate an agent click by click. They set the goal, check the plan, approve the risky parts and review the result.",
    ),
    (
        "Errors get ambiguous.",
        "A button either works or it does not. An agent can succeed at the wrong thing, fail halfway, or finish with side effects nobody asked for.",
    ),
]

FOUR_CHANGE_IDS = ("time", "authorship", "supervise", "errors")


def build_four_changes_merged() -> list[dict]:
    wia = load_json(ROOT / "data" / "interactions" / "what-is-ax.json")
    by_id = {c["id"]: c for c in wia.get("fourChanges", [])}
    items: list[dict] = []
    for i, cid in enumerate(FOUR_CHANGE_IDS):
        title, text = AX_CHANGES[i]
        fc = by_id.get(cid, {})
        bars = fc.get("bars", {})
        items.append(
            {
                "id": cid,
                "title": title,
                "text": text,
                "bars_reg": bars.get("reg", [{"k": "you", "w": 1}]),
                "bars_ax": bars.get("ax", [{"k": "you", "w": 1}]),
                "markers": fc.get("markers"),
            }
        )
    return items


STATE_GLYPHS: dict[str, str] = {
    "queued": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/>',
    "planning": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="7" y1="7" x2="10" y2="4" stroke="currentColor" stroke-width="1.5"/>',
    "waiting": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 1.5 A5.5 5.5 0 0 1 7 12.5" fill="currentColor"/>',
    "working": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    "needs": '<circle cx="7" cy="7" r="3" fill="currentColor"/>',
    "paused": '<rect x="4" y="4" width="2.5" height="6" fill="currentColor"/><rect x="7.5" y="4" width="2.5" height="6" fill="currentColor"/>',
    "review": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="7" r="1.8" fill="currentColor"/>',
    "completed": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 7 L6.5 9 L10 5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    "failed": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5" stroke="currentColor" stroke-width="1.5"/>',
    "stopped": '<rect x="4.5" y="4.5" width="5" height="5" fill="currentColor"/>',
    "reverted": '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 5 A3 3 0 1 0 8 8" fill="none" stroke="currentColor" stroke-width="1.3"/><polygon points="5,3 5,7 8,7" fill="currentColor"/>',
}

STATE_VOCAB_META: list[dict] = [
    {
        "id": "queued",
        "label": "Queued",
        "person": False,
        "meaning": "Task received, not started yet.",
        "who": "Agent",
        "notify": "No",
        "example_ui": "Task received. Docs agent is reading 6 files. Follow along in Tasks.",
    },
    {
        "id": "planning",
        "label": "Planning",
        "person": False,
        "meaning": "Building or revising a plan.",
        "who": "Agent",
        "notify": "No",
        "example_ui": "I'll check 24 accounts, fix their contact data and draft renewal emails.",
    },
    {
        "id": "waiting",
        "label": "Waiting for approval",
        "person": True,
        "meaning": "Plan or action proposed, nothing done until a person decides.",
        "who": "Person",
        "notify": "Yes",
        "example_ui": "Allow Docs agent to search your Drive?",
    },
    {
        "id": "working",
        "label": "Working",
        "person": False,
        "meaning": "Executing steps.",
        "who": "Agent",
        "notify": "No",
        "example_ui": "Reading the support macros (3 of 9)",
    },
    {
        "id": "needs",
        "label": "Needs input",
        "person": True,
        "meaning": "Blocked on a question only a person can answer.",
        "who": "Person",
        "notify": "Yes",
        "example_ui": "Needs your input: 1 question about the refund policy",
    },
    {
        "id": "paused",
        "label": "Paused",
        "person": True,
        "meaning": "Stopped on purpose by a person or by a limit. Resumes where it left off.",
        "who": "Person",
        "notify": "Only if paused by a limit",
        "example_ui": "Paused after step 5. Nothing was changed after your pause.",
    },
    {
        "id": "review",
        "label": "Ready for review",
        "person": True,
        "meaning": "Done, output waiting to be accepted.",
        "who": "Person",
        "notify": "Yes",
        "example_ui": "18 drafted replies. 3 flagged for your attention.",
    },
    {
        "id": "completed",
        "label": "Completed",
        "person": False,
        "meaning": "Done and accepted, or done with nothing to review.",
        "who": "Nobody",
        "notify": "Optional",
        "example_ui": "Sent 14 replies. Edited 3. Skipped 1, kept as draft in Inbox.",
    },
    {
        "id": "failed",
        "label": "Failed",
        "person": True,
        "meaning": "Could not finish. Work so far is kept. Reason available.",
        "who": "Person",
        "notify": "Yes",
        "example_ui": "The CRM didn't respond on step 4. I retried once.",
    },
    {
        "id": "stopped",
        "label": "Stopped",
        "person": False,
        "meaning": "Ended early by a person. Says who and when.",
        "who": "Nobody",
        "notify": "No",
        "example_ui": "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept. Revert them?",
    },
    {
        "id": "reverted",
        "label": "Reverted",
        "person": False,
        "meaning": "Changes from this run were undone. Says who and when.",
        "who": "Nobody",
        "notify": "No",
        "example_ui": "Reverted 11 of 12 changes. 1 skipped because of a newer edit.",
    },
]


def state_badge_html(state_id: str, label: str, person: bool) -> str:
    glyph = STATE_GLYPHS.get(state_id, STATE_GLYPHS["working"])
    cls = "kw-state is-person" if person else "kw-state"
    safe = html_lib.escape(label)
    return (
        f'<span class="{cls}"><svg viewBox="0 0 14 14" aria-hidden="true">{glyph}</svg>'
        f"<span>{safe}</span></span>"
    )


def build_state_vocab_rows() -> list[dict]:
    rows = []
    for meta in STATE_VOCAB_META:
        rows.append(
            {
                **meta,
                "badge_html": state_badge_html(meta["id"], meta["label"], meta["person"]),
            }
        )
    return rows


def enrich_checklist(cl: dict) -> dict:
    pages_file = load_json(ROOT / "data" / "pages.json")
    pages = pages_file.get("pages", pages_file)
    drawer = load_json(ROOT / "data" / "checklist-drawer.json")
    demos = load_json(ROOT / "data" / "interactions" / "demos.json").get("demos", {})
    cards = load_json(ROOT / "data" / "cards.json").get("patterns", {})
    for group in cl.get("groups", []):
        for item in group.get("items", []):
            key = item.get("text", "")
            meta = drawer.get(key, {})
            item["drawerQuestion"] = meta.get("question", key)
            item["explanation"] = meta.get("explanation", "")
            slug = item.get("pattern", "")
            page = pages.get(slug) if isinstance(pages.get(slug), dict) else {}
            card = cards.get(slug, {})
            num = page.get("number") or card.get("number")
            title = page.get("title") or card.get("title") or ""
            if num and title:
                item["patternTitle"] = f"{num} {title}"
            elif slug == "state-vocabulary":
                item["patternTitle"] = "State vocabulary"
            else:
                item["patternTitle"] = title or "Open pattern"
            if num:
                item["patternLinkLabel"] = f"Open pattern {num}"
            elif slug == "state-vocabulary":
                item["patternLinkLabel"] = "Open state vocabulary"
            else:
                item["patternLinkLabel"] = "Open pattern"
            path = page.get("path", f"/patterns/{slug}/")
            item["patternPath"] = path.lstrip("/")
            ill = page.get("illustrationId")
            item["coverBase"] = cover_base(ill) if ill else ""
            demo_id = item.get("demo", "")
            demo_def = demos.get(demo_id, {})
            item["demoMeta"] = {
                "parts": demo_def.get("parts", []),
                "states": demo_def.get("states", []),
                "defaultState": item.get("state"),
            }
    return cl


ANA_TIMELINE = [
    {
        "time": "Thu 10:40",
        "slug": "delegating-a-task",
        "line": "Ana selects 24 accounts and hands the task to the Research agent. A receipt appears.",
    },
    {
        "time": "Thu 10:41",
        "slug": "plan-and-scope",
        "line": "The agent answers with a plan of 5 steps. Ana edits one assumption and sets a stop at 60 lookups.",
    },
    {
        "time": "Thu 10:45",
        "slug": "background-work-and-progress",
        "line": "The work runs in the background while Ana is in another tab. At 11:05 she adds an instruction: skip accounts under legal hold.",
    },
    {
        "time": "Thu 11:30",
        "slug": "many-agents",
        "line": "The Research agent hands its 21 account summaries to the Cleanup agent and the Outreach agent.",
    },
    {
        "time": "Thu 12:10",
        "slug": "approval-ladder",
        "line": "Ana approves merging 31 duplicate contacts. Earlier, at 11:20, the Research agent had a question about legacy plan accounts.",
    },
    {
        "time": "Thu 12:40",
        "slug": "errors-and-recovery",
        "line": "The billing sync does not respond. The agent retries once, keeps the work done, and offers Retry or Continue without.",
    },
    {
        "time": "Thu 14:02",
        "slug": "review-queue",
        "line": "The Outreach agent has 18 drafted renewal emails, 3 flagged. Ana reviews them, edits 3, skips 1, sends 17.",
    },
    {
        "time": "Thu 14:20",
        "slug": "identity-and-explainability",
        "line": "On the Quarry Bay Foods page, the health summary carries the AI marker. Ana checks its sources and edits a sentence.",
    },
    {
        "time": "Thu 14:25",
        "slug": "memory-and-context",
        "line": 'The Cleanup agent saves "invoices go to finance@ first" to memory. Ana excludes one memory for this task.',
    },
    {
        "time": "Fri 09:00",
        "slug": "undo-and-revert-log",
        "line": "Two Kasia Nowak records were not duplicates. Ana reverts those two merges. Seventeen sent emails stay marked can't revert.",
    },
    {
        "time": "Not a moment in Ana's day",
        "slug": "design-system-for-agents",
        "line": "This one lives on Kettlewick's own docs site: docs that agents can read, query and check against.",
        "aside": True,
    },
]

def principle_one_line(principle_id: str) -> str:
    rule = LANDING_PRINCIPLE_COPY.get(principle_id, {}).get("rule", "")
    return rule.strip() if rule else ""


def principle_image_src(number: str) -> str:
    src, _ = principle_image(number)
    return src


def principle_image_has_file(number: str) -> bool:
    _, has_file = principle_image(number)
    return has_file


LANDING_PRINCIPLE_COPY = {
    "show-who-acted": {
        "rule": "When an agent changes something, say who it was, who it acted for, and link back to the session.",
        "moment": "Thu 14:20, the AI marker on the health summary.",
    },
    "agents-never-pass-as-people": {
        "rule": "Give agents a mark people cannot mistake for a person's avatar.",
    },
    "match-friction-to-risk": {
        "rule": "If an action is hard to undo, make the agent ask more deliberately, not less.",
        "moment": "Thu 12:10, the approval ladder.",
    },
    "never-make-people-babysit": {
        "rule": "Only interrupt when someone must decide. Put everything else where they can check when they want.",
        "moment": "Thu 10:45, one status line while Ana works elsewhere; 11:20, a single ping when the agent needs her.",
    },
    "show-the-work": {
        "rule": "Leave a trail people can skim: one line up front, steps on tap, raw detail behind that.",
    },
    "delegation-is-not-the-end-of-control": {
        "rule": "After someone delegates, they can still pause, steer, or stop without throwing the task away.",
        "moment": "Thu 11:05, Ana adds an instruction mid run.",
    },
    "every-action-has-a-way-back": {
        "rule": "Offer a revert for each change, and say upfront when there is no undo.",
        "moment": 'Fri 09:00, the revert log, 17 sent emails marked "can\'t revert".',
    },
    "one-name-per-state": {
        "rule": "Pick one word per state and use it on the card, the notification, the log, and the API.",
        "moment": "Any time: Kettlewick's sessions panel and every notification share the same 11 state names.",
    },
}

ALSO_IN_GUIDE = [
    ("state-vocabulary", "State vocabulary and agent copy", "Eleven shared state names and how to write them."),
    ("market", "State of the market", "17 design systems checked as of 10 Dec 2026."),
]

ENTRY_CARDS = [
    ("state-vocabulary", "State vocabulary and agent copy", "Eleven shared state names and how to write them."),
    ("checklist", "Pre-ship checklist", "31 yes or no questions."),
    ("market", "State of the market", "17 design systems checked as of 10 Dec 2026."),
]

INDEX_SECTIONS = [
    ("user-flow", "User flow", "Follow Ana Kim through one renewal task, Thursday to Friday."),
    ("what-is-ax", "What is AX", "How agentic experience differs from regular UX, in plain terms."),
    ("principles", "Principles", "Eight rules that keep showing up when agents act."),
    ("patterns", "Patterns", "Eleven patterns along the flow of agentic work."),
    ("state-vocabulary", "State vocabulary", "Shared state names and agent copy."),
    ("checklist", "Pre-ship checklist", "31 yes or no questions before you ship."),
    ("market", "State of the market", "What 17 design systems agree and disagree on."),
    ("sources", "Sources", "Research and references behind the guide."),
    ("full", "Full guide", "The entire guide on one scrollable page."),
]

DEMO_CAPTION_LABELS = {
    "d1": "Demo D1",
    "d2": "Demo D2",
    "d2b": "Demo D2b",
    "d3": "Demo D3",
    "d3b": "Demo D3b",
    "d3c": "Demo D3c",
    "d4": "Demo D4",
    "d4b": "Demo D4b",
    "d5": "Demo D5",
    "d6": "Demo D6",
    "d7": "Demo D7",
    "d8": "Demo D8",
    "d8b": "Demo D8b",
    "d9": "Demo D9",
    "d10a": "Demo D10a",
    "d10b": "Demo D10b",
    "d11": "Demo D11",
    "d12": "Demo D12",
}

DEMO_PREVIEW_FILES: dict[str, str] = {
    "d4": "assets/figma-previews/d4-stage-band@2x.png",
    "d4b": "assets/figma-previews/d4-stage-band@2x.png",
}


def git_asset_version() -> str:
    try:
        r = subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            cwd=ROOT,
        )
        if r.returncode == 0:
            return r.stdout.strip() or "dev"
    except OSError:
        pass
    return "dev"


DEMO_TAB_LABELS = {
    "d1": "Delegate",
    "d2": "Plan",
    "d2b": "Cost",
    "d3": "Background",
    "d3b": "Steering",
    "d3c": "Outside window",
    "d4": "Ladder",
    "d4b": "Questions",
    "d5": "Review queue",
    "d6": "Revert log",
    "d7": "Recovery",
    "d8": "Identity",
    "d8b": "AI marker",
    "d9": "Memory",
    "d10a": "Handoff",
    "d10b": "Conflict",
    "d11": "Design system",
    "d12": "States",
    "d13": "Copy",
}

# Pages whose demo tabs are scenarios (label + caption under stage).
PATTERN_SCENARIO_SWITCHERS: dict[str, dict[str, str]] = {
    "background-work-and-progress": {
        "d3": "The agent keeps working on the task while you do something else; each card shows status and trace.",
        "d3b": "You correct the run mid-flight with pause, a new instruction, or stop.",
        "d3c": "You closed the tab; when agents need you, the same summary reaches you on the menu bar and lock screen.",
    },
    "plan-and-scope": {
        "d2": "The agent shows numbered steps, what it will touch, and editable assumptions before work starts.",
        "d2b": "A usage meter pauses at your limit so you can add capacity or finish with what you have.",
    },
    "many-agents-handoffs-and-conflicts": {
        "d10a": "One parent task lists nested agents with a visible handoff line between them.",
        "d10b": "A person and an agent both changed the same field; you see both versions before resolving.",
    },
    "identity-presence-and-explainability": {
        "d8": "Hexagon agent mark, round people avatars, and fixed attribution on a shared record.",
        "d8b": "AI-produced text carries a marker, sources on explain, and restore after your edit.",
    },
}


def pattern_narrative_path(slug: str) -> Path | None:
    path = ROOT / "data" / "pattern-narrative" / f"{slug}.json"
    return path if path.is_file() else None


PATTERN_ARTICLE_IDS: dict[str, str] = {
    "delegating-a-task": "pattern-1-delegating-a-task",
    "plan-and-scope": "pattern-2-plan-and-scope",
    "background-work-and-progress": "pattern-3-background-work-and-progress",
    "approval-ladder": "pattern-4-asking-for-approval-the-approval-ladde",
    "review-queue": "pattern-5-handing-off-the-result-the-review-queu",
    "undo-and-revert-log": "pattern-6-undo-and-the-revert-log",
    "errors-and-recovery": "pattern-7-errors-and-recovery",
    "identity-and-explainability": "pattern-8-identity-presence-and-explainability",
    "memory-and-context": "pattern-9-memory-and-context",
    "many-agents": "pattern-10-many-agents-handoffs-and-conflicts",
    "design-system-for-agents": "pattern-11-your-design-system-read-by-agents",
}


def narrative_rich_inline(text: str) -> str:
    """Markdown inline unless the string already carries trusted anchor HTML from the build."""
    text = (text or "").strip()
    if not text:
        return ""
    if re.search(r"<a\s", text, re.I):
        return text
    return md_inline(text)


DEMO_FRAME_CYCLE = ("statement", "captions", "pins")


def enrich_pattern_narrative_demos(data: dict, demos_meta: dict) -> dict:
    """Assign rotating full-width demo frames; never split/sticky beside copy."""
    out = json.loads(json.dumps(data))
    demo_idx = 0
    for sec in out.get("sections", []):
        if sec.get("type") != "demo":
            continue
        sec.pop("layout", None)
        frame = sec.get("frame") or DEMO_FRAME_CYCLE[demo_idx % len(DEMO_FRAME_CYCLE)]
        sec["frame"] = frame
        demo_idx += 1
        demo_id = sec.get("id", "")

        if frame == "statement":
            continue

        if frame == "captions":
            caps: list[str] = list(sec.get("captions") or [])
            intro = (sec.get("intro_statement") or "").strip()
            if intro:
                caps.insert(0, intro)
                sec.pop("intro_statement", None)
            for p in sec.pop("intro_paragraphs", []) or []:
                p = str(p).strip()
                if p and p not in caps:
                    caps.append(p)
            note = (sec.get("note") or "").strip()
            if note and len(caps) < 3:
                caps.append(note)
                sec.pop("note", None)
            sec["captions"] = caps[:3]
            continue

        if frame == "pins":
            parts = demos_meta.get(demo_id, {}).get("parts") or []
            sec["legend_parts"] = parts[:6]
            sec.pop("intro_statement", None)
            sec.pop("intro_paragraphs", None)
            sec.pop("note", None)

    form = dict(out.get("form") or {})
    form.pop("sticky", None)
    form.pop("sticky_demo", None)
    out["form"] = form
    return out


def prepare_pattern_narrative(data: dict, slug: str | None = None) -> dict:
    """Render markdown bullets/paragraphs in narrative sections for templates."""
    out = dict(data)
    sections: list[dict] = []
    timeline: list[dict] = []
    for i, sec in enumerate(data.get("sections", [])):
        sec = dict(sec)
        if sec.get("type") == "beat":
            sec.setdefault("id", f"beat-{i}")
            if sec.get("time"):
                timeline.append(
                    {
                        "id": sec["id"],
                        "time": sec["time"],
                        "label": (sec.get("title") or "")[:48],
                    }
                )
            for key in ("quote", "stat_label", "stat_caption"):
                if sec.get(key):
                    sec[key] = md_inline(str(sec[key]).strip())
            for key in ("note", "cite"):
                if sec.get(key):
                    sec[key] = narrative_rich_inline(str(sec[key]))
            if sec.get("stat_value"):
                sec["stat_value"] = md_inline(str(sec["stat_value"]).strip())
            if sec.get("paragraphs"):
                sec["paragraphs_html"] = "".join(intro_paragraph_html(p) for p in sec["paragraphs"])
            if sec.get("bullets"):
                items = "".join(f"<li>{md_inline(b)}</li>" for b in sec["bullets"])
                sec["bullets_html"] = f"<ul>{items}</ul>"
            if sec.get("prose_after_bullets"):
                sec["prose_after_html"] = "".join(intro_paragraph_html(p) for p in sec["prose_after_bullets"])
        elif sec.get("type") == "demo":
            if sec.get("intro_paragraphs"):
                sec["intro_paragraphs_html"] = "".join(
                    intro_paragraph_html(p) for p in sec["intro_paragraphs"]
                )
            if sec.get("captions"):
                sec["captions"] = [md_inline(str(c).strip()) for c in sec["captions"]]
            if sec.get("legend_parts"):
                leg = []
                for p in sec["legend_parts"]:
                    leg.append(
                        {
                            "id": p.get("id", ""),
                            "label": md_inline(str(p.get("label", "")).strip()),
                            "hint": md_inline(str(p.get("hint", "")).strip()),
                        }
                    )
                sec["legend_parts"] = leg
            if sec.get("note"):
                sec["note"] = narrative_rich_inline(str(sec["note"]))
        sections.append(sec)
    enrich_sections_editorial(sections, md_inline)
    out["sections"] = sections
    out["timeline"] = timeline
    out["form"] = dict(out.get("form") or {})
    return out


WHAT_IS_AX_NARRATIVE_PATH = ROOT / "data" / "what-is-ax-narrative.json"


def _narrative_index_base(base_path: str) -> str:
    bp = (base_path or "/").strip()
    if not bp.endswith("/"):
        bp = f"{bp}/"
    return bp


def _apply_narrative_home_links(text: str, index_base: str) -> str:
    return text.replace("{{BASE}}", index_base.rstrip("/") or "")


def prepare_what_is_ax_narrative(data: dict, base_path: str) -> dict:
    index_base = _narrative_index_base(base_path)
    raw = json.loads(json.dumps(data))
    for sec in raw.get("sections", []):
        if sec.get("type") != "beat":
            continue
        for key in (
            "statement",
            "note",
            "cite",
            "quote",
            "stat_label",
            "stat_caption",
            "term_callout",
        ):
            if sec.get(key):
                sec[key] = _apply_narrative_home_links(str(sec[key]), index_base)
        for list_key in ("paragraphs", "bullets", "prose_after_bullets"):
            if sec.get(list_key):
                sec[list_key] = [
                    _apply_narrative_home_links(str(p), index_base) for p in sec[list_key]
                ]
    return prepare_pattern_narrative(raw)


def what_is_ax_interaction_ctx(
    wia_md: str, cards: dict, sections_guide: dict
) -> dict:
    """Shared What is AX data: two-flows JSON, opinion chips, how-to-read tabs."""
    wia = load_json(ROOT / "data" / "interactions" / "what-is-ax.json")
    how_md = ""
    ax_md = wia_md
    if "## 1. What AX is" in wia_md:
        how_md = wia_md.split("## 1. What AX is", 1)[0].strip()
        ax_md = ("## 1. What AX is" + wia_md.split("## 1. What AX is", 1)[1]).strip()
    intro_bits: list[str] = []
    if how_md:
        intro_bits = [
            p.strip()
            for p in re.split(
                r"\n\n+",
                how_md.replace("## How to read this guide", "").strip(),
            )
            if p.strip() and not p.startswith("---")
        ]
        how_to_read_intro = intro_paragraph_html(intro_bits[0]) if intro_bits else ""
    else:
        how_to_read_intro = ""
    lead_m = re.search(
        r"## 1\. What AX is\s*\n+(.+?)(?:\n\n|\Z)",
        ax_md,
        re.DOTALL,
    )
    lead = (
        lead_m.group(1).strip().split("\n\n")[0].strip()
        if lead_m
        else "AX is the experience of working with an AI that does things, not only says things."
    )
    pattern_meta = {
        slug: {"number": cards["patterns"][slug]["number"], "title": cards["patterns"][slug]["title"]}
        for slug in cards["patterns"]
    }
    opinion_chips = []
    for qm in wia.get("questionMap", []):
        pats = [s for s in qm.get("patterns", []) if s in pattern_meta]
        nums = ", ".join(pattern_meta[s]["number"] for s in pats)
        href = f"patterns/{pats[0]}/" if pats else "patterns/"
        opinion_chips.append({"q": qm["q"], "nums": nums, "href": href})
    how_to_read_tabs = [
        {
            "id": "anatomy",
            "label": "Anatomy",
            "body": "Which parts belong in the UI, labelled on the Kettlewick demo.",
        },
        {
            "id": "states",
            "label": "States",
            "body": "How the pattern behaves while the agent works, waits, or needs someone.",
        },
        {
            "id": "copy",
            "label": "Copy",
            "body": "Example strings you can adapt for your product voice.",
        },
        {
            "id": "contrast",
            "label": "Do and Don't",
            "body": "Short contrast lists so teams agree what good looks like.",
        },
    ]
    if intro_bits:
        parts_m = re.search(
            r"its anatomy, its states, example copy you can adapt, do and don't",
            intro_bits[0],
            re.I,
        )
        if parts_m:
            how_to_read_tabs[0]["body"] = (
                "Which parts belong in the UI, labelled on the Kettlewick demo."
            )
            how_to_read_tabs[1]["body"] = (
                "Its states while the agent works, waits, or needs someone."
            )
            how_to_read_tabs[2]["body"] = (
                "Example copy you can adapt for your product voice."
            )
            how_to_read_tabs[3]["body"] = (
                "Do and don't lists so teams agree what good looks like."
            )
    how_to_read_proposal_note = (
        re.sub(r"\*\*([^*]+)\*\*", r"\1", intro_bits[1]).strip()
        if len(intro_bits) >= 2
        else "A few patterns are my own proposals for gaps I could not find covered. They are marked Proposal and should be read as starting points to test, not settled rules."
    )
    return {
        "lead": lead,
        "wia_task": wia.get("task", "Prep Q1 renewals"),
        "opinion_chips": opinion_chips,
        "how_to_read_intro": how_to_read_intro,
        "how_to_read_tabs": how_to_read_tabs,
        "how_to_read_proposal_note": how_to_read_proposal_note,
        "what_is_ax_json": json.dumps(
            {**wia, "patternMeta": pattern_meta},
            separators=(",", ":"),
        ),
    }


def inject_what_is_ax_narrative_into_full(
    full_html: str, env: Environment, base_path: str, cards: dict, sections: dict
) -> str:
    if not WHAT_IS_AX_NARRATIVE_PATH.exists():
        return full_html
    wia_md = sections.get("what-is-ax", "")
    shared = what_is_ax_interaction_ctx(wia_md, cards, sections)
    narrative = prepare_what_is_ax_narrative(load_json(WHAT_IS_AX_NARRATIVE_PATH), base_path)
    fragment = env.get_template("_what_is_ax_full_embed.html").render(
        wia_narrative=narrative,
        base_path=base_path,
        **{k: v for k, v in shared.items() if k != "lead"},
    )
    pattern = re.compile(
        r'(<section class="chapter" id="what-ax">\s*<p class="chapter-label">1\. What AX is</p>\s*<h2 id="what-ax-heading">What AX is</h2>)(.*?)(</section>)',
        re.DOTALL | re.IGNORECASE,
    )

    def repl(m: re.Match[str], frag: str = fragment) -> str:
        return m.group(1) + frag + m.group(3)

    return pattern.sub(repl, full_html, count=1)


def apply_pattern_narrative_ctx(ctx: dict, page_id: str, pinfo: dict, md_chunk: str, cards: dict) -> str:
    """Fill template context for narrative pattern pages. Returns template name."""
    nar_path = pattern_narrative_path(page_id)
    if not nar_path:
        return "pattern"
    demos_interactions = load_json(ROOT / "data" / "interactions" / "demos.json").get("demos", {})
    narrative = enrich_pattern_narrative_demos(load_json(nar_path), demos_interactions)
    narrative = prepare_pattern_narrative(narrative, slug=page_id)
    narrative = inject_demo_html_into_narrative(narrative, demos_interactions)
    ctx["pattern_narrative"] = narrative
    ctx["narrative_form"] = narrative["form"]
    ctx["narrative_timeline"] = narrative.get("timeline") or []
    ctx["pattern_article_id"] = PATTERN_ARTICLE_IDS.get(page_id, "")
    ctx["pattern_explainer_html"] = ""
    ctx["use_when"] = ""
    fields = extract_pattern_fields(html_for_markdown(md_chunk) if md_chunk else "")
    ctx["lead"] = fields.get("lead") or ""
    if not ctx["lead"]:
        for sec in narrative.get("sections", []):
            if sec.get("type") == "beat" and sec.get("paragraphs"):
                ctx["lead"] = first_sentence(sec["paragraphs"][0])
                break
    demo_ids = narrative.get("demos") or pinfo.get("demos", [])
    contrast = narrative.get("contrast") or {}
    demo_meta: dict[str, dict] = {}
    for d in demo_ids:
        if d not in demos_interactions:
            continue
        entry = dict(demos_interactions[d])
        if contrast.get("do") or contrast.get("dont"):
            entry["contrast"] = contrast
        demo_meta[d] = entry
    ctx["demo_meta_json"] = json.dumps(demo_meta, separators=(",", ":"))
    ctx["demo_labels"] = DEMO_TAB_LABELS
    idx = PATTERN_SLUGS.index(page_id) + 1
    ctx["pattern_index"] = idx
    ctx["workflow_ticks"] = [
        {
            "index": n + 1,
            "number": cards["patterns"][PATTERN_SLUGS[n]]["number"],
            "slug": PATTERN_SLUGS[n],
            "title": cards["patterns"][PATTERN_SLUGS[n]]["title"],
            "short_title": PATTERN_RAIL_SHORT.get(
                PATTERN_SLUGS[n], cards["patterns"][PATTERN_SLUGS[n]]["title"]
            ),
            "current": PATTERN_SLUGS[n] == page_id,
        }
        for n in range(11)
    ]
    ctx["related_cards"] = pattern_related_cards(page_id, pinfo, cards)
    ctx["cover_base"] = cover_base(pinfo.get("illustrationId"))
    desk = pattern_desk_preview(page_id)
    ctx["desk_preview_hero_src"] = desk["src"]
    ctx["desk_preview_hero_has_file"] = desk["has_file"]
    ctx["desk_placeholder_label"] = pattern_desk_placeholder_label(page_id)
    if desk["has_file"]:
        ctx["lead"] = ""
    return "pattern-narrative"


def inject_pattern_narratives_into_full(full_html: str, env: Environment, base_path: str) -> str:
    for slug in PATTERN_SLUGS:
        nar_path = pattern_narrative_path(slug)
        if not nar_path:
            continue
        article_id = PATTERN_ARTICLE_IDS[slug]
        demos_meta = load_json(ROOT / "data" / "interactions" / "demos.json").get("demos", {})
        narrative = prepare_pattern_narrative(
            enrich_pattern_narrative_demos(load_json(nar_path), demos_meta),
            slug=slug,
        )
        narrative = inject_demo_html_into_narrative(narrative, demos_meta)
        fragment = env.get_template("_pattern_narrative_full_embed.html").render(
            pattern_narrative=narrative,
            demo_labels=DEMO_TAB_LABELS,
            base_path=base_path,
        )
        pattern = re.compile(
            rf'(<article class="pattern" id="{re.escape(article_id)}">\s*<h3 class="pattern-title">.*?</h3>)(.*?)(</article>)',
            re.DOTALL | re.IGNORECASE,
        )

        def repl(m: re.Match[str], frag: str = fragment) -> str:
            return m.group(1) + frag + m.group(3)

        full_html = pattern.sub(repl, full_html, count=1)
    return full_html


NARRATIVE_LEAK_PHRASES = (
    "Where we are in the story",
    "Don't column in the demo",
    "The Don't column in the demo",
    "**In the demo:",
    "In the demo (",
)


def verify_pattern_narrative_pages(site_dir: Path) -> list[str]:
    """Static QA on built pattern narrative HTML (no screenshots)."""
    errors: list[str] = []
    for slug in PATTERN_SLUGS:
        page_path = site_dir / "patterns" / slug / "index.html"
        if not page_path.is_file():
            continue
        html = page_path.read_text(encoding="utf-8")
        if "pattern-narrative-page" not in html:
            continue
        demo_ids = re.findall(r'data-narrative-demo="([^"]+)"', html)
        counts: dict[str, int] = {}
        for did in demo_ids:
            counts[did] = counts.get(did, 0) + 1
        for did, n in counts.items():
            if n > 1:
                errors.append(f"{slug}: demo {did} mounted {n} times")
        if "pattern-narrative-demo--sticky" in html:
            errors.append(f"{slug}: sticky demo markup present")
        if "editorial-split--demo-right" in html or "pattern-narrative-demo-split" in html:
            errors.append(f"{slug}: split demo beside copy present")
        if 'is-stage-scaled' in html and "pattern-narrative-page" in html:
            errors.append(f"{slug}: scaled narrative demo stage present")
        for phrase in NARRATIVE_LEAK_PHRASES:
            if phrase in html:
                errors.append(f"{slug}: authoring leak {phrase!r}")
    return errors


def verify_no_literal_entity_leaks(site_dir: Path) -> list[str]:
    """Fail when editorial copy was double-escaped (visible &quot; on screen)."""
    errors: list[str] = []
    pat = re.compile(r"&amp;quot;|&amp;lt;|&amp;gt;|&amp;amp;")
    for path in sorted(site_dir.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if pat.search(html) and (
            "editorial-statement" in html or "editorial-quote" in html
        ):
            rel = path.relative_to(site_dir).as_posix()
            errors.append(f"{rel}: double-escaped HTML entity in editorial copy")
    return errors


def verify_no_placeholder_copy(site_dir: Path) -> list[str]:
    """Fail the build if shipped pages still contain template placeholder titles."""
    errors: list[str] = []
    checks: list[tuple[re.Pattern[str], str]] = [
        (re.compile(r'<p class="chapter-label">\s*Section\s*</p>', re.I), "chapter-label “Section”"),
        (re.compile(r'<h1[^>]*>\s*Section\s*</h1>', re.I), "H1 “Section”"),
        (re.compile(r'<h2[^>]*>\s*Section\s*</h2>', re.I), "H2 “Section”"),
        (re.compile(r'<p class="chapter-label">[^<]*\bLorem\b', re.I), "chapter-label with Lorem"),
        (re.compile(r'<h1[^>]*>\s*Lorem\b', re.I), "H1 Lorem placeholder"),
        (re.compile(r'<title>[^<]*\b(Lorem|TODO)\b', re.I), "<title> placeholder"),
        (re.compile(r'<h[12][^>]*>[^<]*\bTODO\b', re.I), "heading TODO"),
    ]
    for path in sorted(site_dir.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        rel = path.relative_to(site_dir).as_posix()
        for pat, label in checks:
            if pat.search(html):
                errors.append(f"{rel}: {label}")
    return errors


def verify_two_tone_statements(site_dir: Path) -> list[str]:
    errors: list[str] = []
    errors.extend(selfcheck_two_tone_renderer())
    for path in sorted(site_dir.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if "editorial-tone-rest" not in html and "editorial-tone-em" not in html:
            continue
        rel = path.relative_to(site_dir).as_posix()
        errors.extend(two_tone_spacing_errors(html, source=rel))
    return errors


def verify_editorial_landing_pages(site_dir: Path) -> list[str]:
    errors: list[str] = []
    landing = site_dir / "index.html"
    if landing.is_file():
        html = landing.read_text(encoding="utf-8")
        if "editorial-split--demo-right" in html:
            errors.append("landing: editorial-split--demo-right present")
        if "Meet Ana: Prep Q1 renewals" in html:
            errors.append("landing: duplicate Meet Ana heading")
        if "landing-pattern-cover-standalone" in html:
            errors.append("landing: bordered cover shell present")
        if "index-hero" not in html:
            errors.append("index: missing index-hero")
        if 'id="meet-ana"' in html:
            errors.append("index: full meet-ana block belongs on user-flow only")
    user_flow = site_dir / "user-flow" / "index.html"
    if user_flow.is_file():
        html = user_flow.read_text(encoding="utf-8")
        if 'id="meet-ana"' not in html:
            errors.append("user-flow: missing meet-ana section")
    wia = site_dir / "what-is-ax" / "index.html"
    if wia.is_file():
        html = wia.read_text(encoding="utf-8")
        if "editorial-split--demo-right" in html:
            errors.append("what-is-ax: editorial-split--demo-right present")
    full = site_dir / "full" / "index.html"
    if full.is_file():
        html = full.read_text(encoding="utf-8")
        if "editorial-split--demo-right" in html:
            errors.append("full: editorial-split--demo-right present")
    return errors


def inject_narratives_into_full(
    full_html: str, env: Environment, base_path: str, cards: dict, sections: dict
) -> str:
    full_html = inject_pattern_narratives_into_full(full_html, env, base_path)
    full_html = inject_what_is_ax_narrative_into_full(full_html, env, base_path, cards, sections)
    return full_html


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def guide_sections(guide: str) -> dict[str, str]:
    """Split guide.md into logical chunks for page rendering."""
    if "## Appendix for the developer" in guide:
        guide = guide.split("## Appendix for the developer")[0]
    chunks: dict[str, str] = {}
    # Landing closing from ## Closing
    if "## Closing" in guide:
        chunks["closing"] = guide.split("## Closing", 1)[1].strip()

    # What is AX: how to read + section 1
    parts: list[str] = []
    if "## How to read this guide" in guide:
        tail = guide.split("## How to read this guide", 1)[1]
        end = tail.find("## 2. Principles")
        block = "## How to read this guide" + (tail[:end] if end != -1 else tail)
        parts.append(block.strip())
    if "## 1. What AX is" in guide:
        tail = guide.split("## 1. What AX is", 1)[1]
        end = tail.find("## 2. Principles")
        block = "## 1. What AX is" + (tail[:end] if end != -1 else tail)
        parts.append(block.strip())
    chunks["what-is-ax"] = "\n\n".join(parts)

    for key, start, end_markers in [
        ("principles", "## 2. Principles", ["## 3."]),
        ("patterns", "## 3. Patterns along the flow", ["### 3.1"]),
        ("state-vocabulary", "## 4.", ["## 5."]),
        ("checklist", "## 5. Pre-ship checklist", ["## 6."]),
        ("market", "## 6. State of the market", ["## Closing", "### Sources"]),
        ("sources", "### Sources", ["## Closing"]),
    ]:
        if start not in guide:
            continue
        tail = guide.split(start, 1)[1]
        end_idx = len(tail)
        for em in end_markers:
            if em in tail:
                end_idx = min(end_idx, tail.index(em))
        chunks[key] = (start + tail[:end_idx]).strip()

    pat = re.compile(r"^### 3\.(\d+)\s+.+$", re.MULTILINE)
    matches = list(pat.finditer(guide))
    for j, m in enumerate(matches):
        num = int(m.group(1))
        if num < 1 or num > 11:
            continue
        slug = PATTERN_SLUGS[num - 1]
        start = m.start()
        end = matches[j + 1].start() if j + 1 < len(matches) else len(guide)
        stop = guide.find("## 4.", start)
        if stop != -1:
            end = min(end, stop)
        chunks[slug] = guide[start:end].strip()

    return chunks


def html_for_markdown(md: str) -> str:
    """Convert a guide chunk to HTML without injecting placeholder section headings."""
    md = (md or "").strip()
    if not md:
        return ""
    return convert(md)


def extract_principle_prose(chunk: str) -> dict[str, str]:
    chunk = (chunk or "").strip()
    if not chunk:
        return {"rule_html": "", "why_html": ""}
    rule_m = re.search(r"\*\*Rule:\*\*\s*(.+?)(?=\n\n\*\*Why)", chunk, re.DOTALL)
    why_m = re.search(
        r"\*\*Why it matters:\*\*\s*(.+?)(?=\n\n\*\*Example|\Z)",
        chunk,
        re.DOTALL,
    )
    rule_html = ""
    why_html = ""
    if rule_m:
        rule_html = f"<p><strong>Rule:</strong> {md_inline(rule_m.group(1).strip())}</p>"
    if why_m:
        why_html = (
            f"<p><strong>Why it matters:</strong> {md_inline(why_m.group(1).strip())}</p>"
        )
    return {"rule_html": rule_html, "why_html": why_html}


def principle_chunks_by_number(principles_md: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for m in re.finditer(
        r"^### (2\.\d+) [^\n]+\n(.*?)(?=^### 2\.\d+|\Z)",
        principles_md,
        re.DOTALL | re.M,
    ):
        out[m.group(1)] = m.group(2).strip()
    return out


def augment_principle_detail_pages(pages_data: dict) -> list[str]:
    """Register /principles/<id>/ pages for build and sitemap."""
    ids: list[str] = []
    principles = pages_data["pages"]["principles"]["principles"]
    pages = pages_data["pages"]
    for p in principles:
        page_key = f"principle-{p['id']}"
        ids.append(page_key)
        pages[page_key] = {
            "slug": f"principles/{p['id']}",
            "path": f"/principles/{p['id']}/",
            "template": "principle-detail",
            "title": p["title"],
            "navId": "principles",
            "number": p["number"],
            "principleRef": p["id"],
            "illustrationId": None,
            "demos": [],
        }
    return ids


def build_principles_items(
    pinfo: dict, sections: dict, cards: dict, pages: dict
) -> list[dict]:
    pr = load_json(ROOT / "data" / "interactions" / "principles.json")
    by_id = {x["id"]: x for x in pr.get("items", [])}
    pr_chunks = principle_chunks_by_number(sections.get("principles", ""))
    principles_items = []
    for p in pinfo.get("principles", []):
        mini = by_id.get(p["id"], {})
        prose = extract_principle_prose(pr_chunks.get(p["number"], ""))
        rel_slug = p.get("relatedPattern", "")
        rel_card = cards["patterns"].get(rel_slug, {})
        user_flow_anchor = ""
        moment = LANDING_PRINCIPLE_COPY.get(p["id"], {}).get("moment", "")
        if moment and rel_slug:
            user_flow_anchor = f"user-flow/#landing-moment-{rel_slug}"
        share = principle_one_line(p["id"]) or p["title"]
        img_src, img_has = principle_image(p["number"])
        principles_items.append(
            {
                "id": p["id"],
                "number": p["number"],
                "title": p["title"],
                "share_quote": share,
                "without": mini.get("without", ""),
                "with": mini.get("with", ""),
                "rule_html": prose["rule_html"],
                "why_html": prose["why_html"],
                "pattern_slug": rel_slug,
                "pattern_label": f"{rel_card.get('number', '')} {rel_card.get('title', '')}".strip(),
                "pattern_href": site_content_href(rel_slug, pages, cards) if rel_slug else "patterns/",
                "user_flow_href": user_flow_anchor,
                "moment": moment,
                "imageSrc": img_src,
                "imageHasFile": img_has,
                "related_demo": p.get("relatedDemo", mini.get("demo", "")),
            }
        )
    return principles_items


def intro_paragraph_html(text: str) -> str:
    text = (text or "").strip()
    if not text:
        return ""
    inner = narrative_rich_inline(text)
    return f"<p>{inner}</p>"


def md_prose_to_html(md: str) -> str:
    md = (md or "").strip()
    if not md:
        return ""
    return convert(md)


def extract_pattern_why_when(md_chunk: str) -> str:
    if not md_chunk:
        return ""
    m = re.search(
        r"^### [^\n]+\n\n(.*?)(?=\n\*\*Anatomy\*\*|\Z)",
        md_chunk,
        re.DOTALL | re.M,
    )
    if not m:
        return ""
    prose = m.group(1).strip()
    for marker in ("**When to use:**", "**Illustration:**", "**Seen in:**", "**Status:**"):
        idx = prose.find(marker)
        if idx != -1:
            prose = prose[:idx].strip()
    html = md_prose_to_html(prose)
    html = re.sub(
        r'<h4 class="guide-label">When to use</h4>\s*<p>.*?</p>\s*',
        "",
        html,
        flags=re.I | re.DOTALL,
    )
    return html.strip()


def extract_contrast_lists(body_html: str) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {"do": [], "dont": []}
    do_m = re.search(
        r'<h4 class="guide-label">Do</h4>\s*<ul>(.*?)</ul>',
        body_html,
        re.DOTALL | re.I,
    )
    dont_m = re.search(
        r'<h4 class="guide-label">Don(?:&#x27;|&#39;|\')t</h4>\s*<ul>(.*?)</ul>',
        body_html,
        re.DOTALL | re.I,
    )
    if do_m:
        out["do"] = re.findall(r"<li>(.*?)</li>", do_m.group(1), re.DOTALL)
        out["do"] = [strip_tags(x) for x in out["do"] if strip_tags(x)]
    if dont_m:
        out["dont"] = re.findall(r"<li>(.*?)</li>", dont_m.group(1), re.DOTALL)
        out["dont"] = [strip_tags(x) for x in out["dont"] if strip_tags(x)]
    return out


def demo_preview_path(demo_id: str) -> str | None:
    rel = DEMO_PREVIEW_FILES.get(demo_id)
    if not rel:
        return None
    for base in (STATIC, ROOT):
        candidate = base / rel
        if candidate.is_file():
            return rel
    return None


def strip_tags(html: str) -> str:
    text = re.sub(r"<[^>]+>", "", html or "").strip()
    return html_lib.unescape(text)


def _parse_md_bullets(body: str) -> list[str]:
    return [m.group(1).strip() for m in re.finditer(r"^- (.+)$", body or "", re.M)]


def _parse_short_version_card(item: str) -> dict:
    stat_m = re.match(r"\*\*(\d+) of (\d+)\s+([^*]+)\*\*(.*)", item.strip(), re.DOTALL)
    if stat_m:
        return {
            "stat": stat_m.group(1),
            "of": stat_m.group(2),
            "headline": stat_m.group(3).strip(),
            "body_html": md_inline(stat_m.group(4).strip().lstrip(":").strip()),
            "emphasis": True,
        }
    label_m = re.match(r"\*\*([^*]+)\*\*\s*(.*)", item.strip(), re.DOTALL)
    if label_m:
        return {
            "stat": "",
            "of": "",
            "headline": label_m.group(1).strip().rstrip(":"),
            "body_html": md_inline(label_m.group(2).strip()),
            "emphasis": False,
        }
    return {
        "stat": "",
        "of": "",
        "headline": "",
        "body_html": md_inline(item.strip()),
        "emphasis": False,
    }


def _parse_disagree_item(item: str) -> dict:
    q_m = re.match(r"\*\*(.+?)\*\*\s*(.*)", item.strip(), re.DOTALL)
    if not q_m:
        return {"question": "", "segments": [{"type": "prose", "html": md_inline(item)}]}
    question = q_m.group(1).strip()
    body = q_m.group(2).strip()
    segments: list[dict] = []
    pos = 0
    for m in re.finditer(
        r'([^:]+?):\s*"([^"]+)"\s*(?:\(\[([^\]]+)\]\(([^)]+)\)\))?',
        body,
    ):
        if m.start() > pos:
            between = body[pos : m.start()].strip().strip(".")
            if between:
                segments.append({"type": "prose", "html": md_inline(between + ".")})
        segments.append(
            {
                "type": "quote",
                "who": m.group(1).strip(),
                "text": m.group(2).strip(),
                "link_label": (m.group(3) or "").strip(),
                "link_href": (m.group(4) or "").strip(),
            }
        )
        pos = m.end()
    remainder = body[pos:].strip()
    if remainder:
        for part in re.split(r"(?<=\.)\s+(?=[A-Z])", remainder):
            part = part.strip()
            if part:
                segments.append({"type": "prose", "html": md_inline(part)})
    return {"question": question, "segments": segments}


def parse_market_deep_read(chunk: str) -> dict:
    """Structured market prose for the deep-read template (copy from guide.md)."""
    chunk = (chunk or "").strip()
    chunk = re.sub(r"^## 6\.\s*State of the market\s*", "", chunk)
    intro = ""
    sections_raw: dict[str, str] = {}
    if "### " in chunk:
        intro_block, rest = chunk.split("### ", 1)
        intro = intro_block.strip()
        for part in re.split(r"\n### ", rest):
            title_line, _, body = part.partition("\n")
            sections_raw[title_line.strip()] = body.strip()
    else:
        intro = chunk

    short_cards = [
        _parse_short_version_card(x)
        for x in _parse_md_bullets(sections_raw.get("The short version", ""))
    ]
    repeat_items = [
        {"body_html": md_inline(x)} for x in _parse_md_bullets(sections_raw.get("What repeats across systems", ""))
    ]
    disagree_items = [
        _parse_disagree_item(x) for x in _parse_md_bullets(sections_raw.get("Where systems disagree", ""))
    ]
    gaps_body = sections_raw.get("Gaps I could not find covered", "")
    gaps_parts = gaps_body.split("\n\n", 1) if gaps_body else ["", ""]
    gaps_items = _parse_md_bullets(gaps_parts[0])
    gaps_foot_html = md_inline(gaps_parts[1].strip()) if len(gaps_parts) > 1 and gaps_parts[1].strip() else ""
    full_text = sections_raw.get("Full list checked", "").strip()
    full_chips = [s.strip() for s in full_text.split(",") if s.strip()] if full_text else []

    return {
        "intro_html": md_inline(intro) if intro else "",
        "short_cards": short_cards,
        "repeat_items": repeat_items,
        "disagree_items": disagree_items,
        "gaps_items": [{"body_html": md_inline(x)} for x in gaps_items],
        "gaps_foot_html": gaps_foot_html,
        "full_chips": full_chips,
    }


def first_sentence(text: str) -> str:
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return ""
    m = re.match(r"^(.+?[.!?])(\s|$)", text)
    return m.group(1) if m else text[:120]


# Figma pattern 3.4 related row (principle + pattern, not pages.json spine)
PATTERN_RELATED: dict[str, list[dict[str, str]]] = {
    "approval-ladder": [
        {"href": "principles/#match-friction-to-risk", "label": "2.3 Match friction to risk"},
        {"href": "patterns/review-queue/", "label": "3.5 Review queue"},
    ],
}


def pattern_related_cards(slug: str, pinfo: dict, cards: dict) -> list[dict[str, str]]:
    if slug in PATTERN_RELATED:
        return PATTERN_RELATED[slug]
    out = []
    for s in pinfo.get("related", []):
        if s not in cards.get("patterns", {}):
            continue
        c = cards["patterns"][s]
        out.append(
            {
                "href": f"patterns/{s}/",
                "label": f'{c["number"]} {c["title"]}',
            }
        )
    return out


def extract_pattern_fields(body_html: str) -> dict[str, str]:
    fields = {"lead": "", "use_when": "", "anatomy_html": "", "states_html": "", "copy_html": "", "contrast_html": ""}
    # lead: first paragraph after h3
    m = re.search(r"<h3[^>]*>.*?</h3>\s*<p>(.+?)</p>", body_html, re.DOTALL)
    if m:
        fields["lead"] = first_sentence(strip_tags(m.group(1)))
    wm = re.search(
        r'<h4 class="guide-label">When to use</h4>\s*<p>(.+?)</p>',
        body_html,
        re.DOTALL | re.I,
    )
    if wm:
        fields["use_when"] = first_sentence(wm.group(1))
    for label, key in [
        ("Anatomy", "anatomy_html"),
        ("States", "states_html"),
        ("Example copy", "copy_html"),
    ]:
        block = re.search(
            rf'<h4 class="guide-label">{label}[^<]*</h4>(.*?)(?=<h4 class="guide-label">|</article>|$)',
            body_html,
            re.DOTALL | re.I,
        )
        if block:
            fields[key] = block.group(1).strip()
    do_block = re.search(
        r'<h4 class="guide-label">Do</h4>(.*?)(?:<h4 class="guide-label">Don\'t</h4>(.*?))?(?=<h4|$)',
        body_html,
        re.DOTALL | re.I,
    )
    if do_block:
        fields["contrast_html"] = (do_block.group(1) or "") + (do_block.group(2) or "")
    return fields


def redirect_script(redirects: dict[str, str], base_path: str) -> str:
    payload = json.dumps(redirects, separators=(",", ":"))
    return f"""<script>
(function () {{
  var base = {json.dumps(base_path)};
  var map = {payload};
  var raw = location.hash.replace(/^#/, "");
  if (!raw) return;
  var target = map[raw];
  if (target) location.replace(base.replace(/\\/$/, "") + (target.charAt(0) === "/" ? target : "/" + target));
}})();
</script>"""


def site_content_href(slug: str, pages: dict, cards: dict) -> str:
    """Root-relative path segment for templates (always under base_path)."""
    if slug in cards.get("patterns", {}):
        return f"patterns/{slug}/"
    meta = pages.get(slug)
    if meta and meta.get("path"):
        return meta["path"].lstrip("/")
    return f"{slug}/" if slug else ""


def neighbor_card(pages_map: dict, slug: str, cards: dict | None = None) -> dict:
    p = pages_map[slug]
    ill = p.get("illustrationId")
    label = p["title"]
    if slug == "landing":
        label = "The AX Guidebook"
    elif cards and slug in cards.get("patterns", {}):
        c = cards["patterns"][slug]
        label = f'{c["number"]} {c["title"]}'
    elif p.get("number"):
        label = f'{p["number"]} {p["title"]}'
    return {
        "href": p["path"].lstrip("/"),
        "label": label,
        "illustration": ill,
        "coverBase": cover_base(ill),
    }


def spine_neighbors(
    spine: list[str], slug: str, cards: dict | None = None
) -> tuple[dict | None, dict | None]:
    pages_data = load_json(ROOT / "data" / "pages.json")["pages"]
    try:
        idx = spine.index(slug)
    except ValueError:
        return None, None
    prev_p = None
    next_p = None
    if idx > 0:
        prev_p = neighbor_card(pages_data, spine[idx - 1], cards)
    elif slug == "what-is-ax":
        prev_p = neighbor_card(pages_data, "user-flow", cards)
    if idx < len(spine) - 1:
        next_p = neighbor_card(pages_data, spine[idx + 1], cards)
    return prev_p, next_p


def meta_for_page(page_id: str, cards: dict, pages: dict) -> tuple[str, str]:
    if page_id == "landing":
        return cards["landing"]["title"], cards["landing"]["description"]
    if page_id == "user-flow":
        return (
            "User flow · AX Guidebook",
            "Follow Ana Kim from Thu 10:40 through Fri 09:00: 24 Q1 renewals in Kettlewick CRM, moment by moment.",
        )
    if page_id == "principles":
        return (
            "Principles · AX Guidebook",
            "Eight screenshot-worthy rules for agentic UX: attribution, friction, supervision, undo, and shared state names.",
        )
    if page_id in cards.get("patterns", {}):
        c = cards["patterns"][page_id]
        title = f'{c["number"]} {c["title"]} · AX Guidebook'
        return title, c["description"]
    p = pages["pages"].get(page_id, {})
    title = f'{p.get("title", page_id)} · AX Guidebook'
    desc = cards.get("pages", {}).get(page_id, {}).get("description", title)
    return title, desc


def write_page(env: Environment, rel_path: str, template: str, **ctx) -> None:
    html = env.get_template(template).render(**ctx)
    dest = OUT / rel_path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")


def copy_assets() -> None:
    for name in ("css", "js", "assets", "img"):
        src = STATIC / name
        dst = OUT / name
        if dst.exists():
            shutil.rmtree(dst)
        if src.exists():
            shutil.copytree(src, dst)
    for name in ("favicon.svg",):
        src = STATIC / name
        if src.is_file():
            shutil.copy2(src, OUT / name)


def _cache_bust_specifier(spec: str, version: str) -> str:
    """Append build version to relative asset URLs in import specifiers."""
    if not spec or not spec.startswith("."):
        return spec
    if spec.startswith("data:"):
        return spec
    if "?v=" in spec or "&v=" in spec:
        return spec
    if "?" in spec:
        return f"{spec}&v={version}"
    return f"{spec}?v={version}"


def _sub_relative_specifiers(text: str, version: str) -> str:
    """Rewrite quoted relative paths in import/export/dynamic import."""

    def bust(spec: str) -> str:
        return _cache_bust_specifier(spec, version)

    def from_repl(match: re.Match[str]) -> str:
        quote, spec = match.group(2), match.group(3)
        return f"{match.group(1)}{quote}{bust(spec)}{quote}"

    def export_repl(match: re.Match[str]) -> str:
        quote, spec = match.group(2), match.group(3)
        return f"{match.group(1)}{quote}{bust(spec)}{quote}"

    def dynamic_repl(match: re.Match[str]) -> str:
        quote, spec = match.group(2), match.group(3)
        return f"{match.group(1)}{quote}{bust(spec)}{quote}{match.group(4)}"

    def side_import_repl(match: re.Match[str]) -> str:
        quote, spec = match.group(2), match.group(3)
        return f"{match.group(1)}{quote}{bust(spec)}{quote}{match.group(4)}"

    text = re.sub(r"(\bfrom\s+)(['\"])(\.\.?[^'\"]+)\2", from_repl, text)
    text = re.sub(
        r"(\bexport\s+[^'\";]+?\s+from\s+)(['\"])(\.\.?[^'\"]+)\2",
        export_repl,
        text,
    )
    text = re.sub(
        r"(\bimport\s*\(\s*)(['\"])(\.\.?[^'\"]+)\2(\s*\))",
        dynamic_repl,
        text,
    )
    text = re.sub(
        r"(\bimport\s+)(['\"])(\.\.?[^'\"]+)\2(\s*;)",
        side_import_repl,
        text,
    )
    return text


def bust_js_cache(js_root: Path, version: str) -> None:
    if not js_root.is_dir():
        return
    for path in js_root.rglob("*.js"):
        original = path.read_text(encoding="utf-8")
        updated = _sub_relative_specifiers(original, version)
        if updated != original:
            path.write_text(updated, encoding="utf-8")


def _sub_css_local_urls(text: str, version: str) -> str:
    patterns = [
        r"(@import\s+)(['\"])(\.\.?[^'\"]+)\2",
        r"(@import\s+url\(\s*)(['\"]?)(\.\.?[^'\")]+)\2(\s*\))",
        r"(url\(\s*)(['\"]?)(\.\.?[^'\")]+)\2(\s*\))",
    ]

    def swap_import(match: re.Match[str]) -> str:
        prefix, quote, spec = match.group(1), match.group(2), match.group(3)
        return f"{prefix}{quote}{_cache_bust_specifier(spec, version)}{quote}"

    def swap_url(match: re.Match[str]) -> str:
        prefix, quote, spec, suffix = match.group(1), match.group(2) or "", match.group(3), match.group(4)
        busted = _cache_bust_specifier(spec, version)
        if quote:
            return f"{prefix}{quote}{busted}{quote}{suffix}"
        return f"{prefix}{busted}{suffix}"

    text = re.sub(patterns[0], swap_import, text)
    text = re.sub(patterns[1], swap_url, text)
    text = re.sub(patterns[2], swap_url, text)
    return text


def bust_css_cache(css_root: Path, version: str) -> None:
    if not css_root.is_dir():
        return
    for path in css_root.rglob("*.css"):
        original = path.read_text(encoding="utf-8")
        updated = _sub_css_local_urls(original, version)
        if updated != original:
            path.write_text(updated, encoding="utf-8")


def bust_cached_assets(out_dir: Path, version: str) -> None:
    bust_js_cache(out_dir / "js", version)
    bust_css_cache(out_dir / "css", version)


def verify_html_asset_cache_bust(out_dir: Path) -> None:
    """Fail the build if generated HTML links local css/js without ?v=."""
    asset_ref = re.compile(
        r"""(?:href|src)=["']([^"']+\.(?:css|js))(?:\?[^"']*)?["']""",
        re.I,
    )
    missing: list[str] = []
    for path in out_dir.rglob("*.html"):
        text = path.read_text(encoding="utf-8")
        for match in asset_ref.finditer(text):
            url = match.group(1)
            if url.startswith(("http://", "https://", "//", "data:")):
                continue
            if "/css/" not in url and "/js/" not in url:
                continue
            full = match.group(0)
            if "?v=" not in full and "&v=" not in full:
                missing.append(f"{path.relative_to(out_dir)}: {url}")
    if missing:
        sample = "\n  ".join(missing[:8])
        raise SystemExit(f"HTML asset URLs missing ?v= cache bust:\n  {sample}")


def emit_llms_txt(base_url: str, base_path: str, cards: dict, pages: dict, spine: list[str]) -> None:
    lines = [
        "# AX Guidebook",
        "",
        "A practical guide to designing agentic experience for product designers.",
        "",
        "## Pages",
        "",
    ]
    lines.append(f"- Home ({base_url}{base_path}): {cards['landing']['description']}")
    for slug in spine:
        if slug not in pages["pages"]:
            continue
        p = pages["pages"][slug]
        desc = cards.get("pages", {}).get(slug, {}).get("description")
        if slug in cards.get("patterns", {}):
            desc = cards["patterns"][slug]["oneLine"]
        path = (base_path + p["path"].lstrip("/")).rstrip("/") + "/index.md"
        lines.append(f"- {p['title']} ({base_url}{path}): {desc}")
    (OUT / "llms.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


def emit_sitemap(base_url: str, base_path: str, pages: dict) -> None:
    urls = [base_url + base_path]
    for pid, p in pages["pages"].items():
        if pid in ("landing", "full"):
            continue
        urls.append(base_url + base_path.rstrip("/") + p["path"])
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    body = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        body.append("  <url>")
        body.append(f"    <loc>{u}</loc>")
        body.append(f"    <lastmod>{today}</lastmod>")
        body.append("  </url>")
    body.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(body) + "\n", encoding="utf-8")


def emit_robots(base_url: str, base_path: str) -> None:
    text = f"User-agent: *\nAllow: /\nSitemap: {base_url}{base_path}sitemap.xml\n"
    (OUT / "robots.txt").write_text(text, encoding="utf-8")


def main() -> None:
    config = load_json(ROOT / "site.config.json")
    pages_data = load_json(ROOT / "data" / "pages.json")
    cards = load_json(ROOT / "data" / "cards.json")
    redirects = load_json(ROOT / "data" / "redirects.json")

    base_path = config["basePath"]
    base_url = config["baseUrl"].rstrip("/") + base_path
    if not base_url.endswith("/"):
        base_url += "/"

    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_guide_html.py")], check=True)
    guide = GUIDE.read_text(encoding="utf-8")
    sections = guide_sections(guide)
    full_body = (ROOT / "guide-body.html").read_text(encoding="utf-8")

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    copy_assets()
    asset_v = git_asset_version()
    bust_cached_assets(OUT, asset_v)
    shutil.copy2(GUIDE, OUT / "guide.md")

    hash_script = redirect_script(redirects, base_path)
    env = Environment(
        loader=FileSystemLoader(str(TEMPLATES)),
        autoescape=select_autoescape(["html", "xml"]),
    )
    env.filters["editorial_tone"] = lambda text: Markup(
        statement_two_tone_html(str(text), md_inline)
    )

    principle_page_ids = augment_principle_detail_pages(pages_data)
    spine = pages_data["spine"]
    nav_links = pages_data["nav"]

    def base_ctx(page_id: str, depth: int = 0) -> dict:
        page_title, meta_desc = meta_for_page(page_id, cards, pages_data)
        page_meta = pages_data["pages"].get(page_id, {})
        path = page_meta.get("path", "/")
        canonical = base_url + path.lstrip("/")
        if path == "/":
            canonical = base_url
        return {
            "page_id": page_id,
            "base_path": base_path,
            "asset_prefix": base_path,
            "base_url": base_url,
            "page_title": page_title,
            "meta_description": meta_desc,
            "og_title": page_title.replace(" · AX Guidebook", ""),
            "og_type": "website" if page_id == "landing" else "article",
            "canonical_url": canonical,
            "og_image": None,
            "noindex": page_meta.get("noindex", False),
            "nav_links": nav_links,
            "current_nav": page_meta.get("navId"),
            "hash_redirect_script": hash_script if page_id in ("landing", "404") else None,
            "asset_v": asset_v,
        }

    # Landing
    pattern_times = pattern_time_by_slug()
    pattern_cards = []
    for slug in PATTERN_SLUGS:
        c = cards["patterns"][slug]
        p = pages_data["pages"][slug]
        desk = pattern_desk_preview(slug)
        pattern_cards.append(
            {
                "slug": slug,
                "number": c["number"],
                "title": c["title"],
                "oneLine": c["oneLine"],
                "illustrationId": p["illustrationId"],
                "coverBase": cover_base(p["illustrationId"]),
                "deskPreviewSrc": desk["src"],
                "deskPreviewHasFile": desk["has_file"],
                "anaTime": pattern_times.get(slug, ""),
                "proposal": p.get("proposal", False),
            }
        )
    principles = pages_data["pages"]["principles"]["principles"]
    cards_by_slug = {c["slug"]: c for c in pattern_cards}
    ana_timeline = []
    for row in ANA_TIMELINE:
        card = cards_by_slug[row["slug"]]
        ana_timeline.append({**row, **card})
    landing_principles = []
    principle_cards = []
    for p in principles:
        extra = LANDING_PRINCIPLE_COPY.get(p["id"], {})
        one = principle_one_line(p["id"]) or p["title"]
        landing_principles.append(
            {
                **p,
                "rule": extra.get("rule", ""),
                "moment": extra.get("moment"),
                "oneLine": one,
            }
        )
        src, has_file = principle_image(p["number"])
        principle_cards.append(
            {
                "id": p["id"],
                "number": p["number"],
                "title": p["title"],
                "oneLine": one,
                "imageSrc": src,
                "imageHasFile": has_file,
            }
        )
    meet_ana_cover = cards_by_slug["delegating-a-task"]["coverBase"]
    hero_src, hero_has = hero_illustration()
    ana_src, ana_has = ana_portrait()
    checklist_raw = load_json(ROOT / "data" / "interactions" / "checklist.json")
    checklist_count = sum(len(g.get("items", [])) for g in checklist_raw.get("groups", []))
    story_ctx = {
        "pattern_cards": pattern_cards,
        "principles": landing_principles,
        "principle_cards": principle_cards,
        "ax_changes": AX_CHANGES,
        "four_changes_merged": build_four_changes_merged(),
        "ana_timeline": ana_timeline,
        "meet_ana_cover": meet_ana_cover,
        "also_in_guide": [{"slug": s, "title": t, "description": d} for s, t, d in ALSO_IN_GUIDE],
        "entry_cards": [{"slug": s, "title": t, "description": d} for s, t, d in ENTRY_CARDS],
        "hero_illus_src": hero_src,
        "hero_illus_has_file": hero_has,
        "checklist_count": checklist_count,
    }
    index_ctx = base_ctx("landing", 0)
    index_ctx.update(story_ctx)
    index_ctx.update(
        {
            "index_sections": [
                {"slug": s, "title": t, "description": d} for s, t, d in INDEX_SECTIONS
            ],
            "hash_redirect_script": hash_script,
        }
    )
    write_page(env, "index.html", "index.html", **index_ctx)

    user_flow_ctx = base_ctx("user-flow", 1)
    user_flow_ctx.update({**story_ctx, "hash_redirect_script": hash_script})
    write_page(env, "user-flow/index.html", "user-flow.html", **user_flow_ctx)

    # Content pages
    page_ids = (
        [
            "what-is-ax",
            "principles",
            "patterns",
            "state-vocabulary",
            "checklist",
            "market",
            "sources",
            "full",
        ]
        + principle_page_ids
        + PATTERN_SLUGS
    )

    for page_id in page_ids:
        pinfo = pages_data["pages"][page_id]
        tpl = pinfo["template"]
        rel = pinfo["path"].lstrip("/")
        if rel == "/":
            continue
        depth = rel.count("/")
        ctx = base_ctx(page_id, depth)
        ctx["page"] = pinfo
        prev_p, next_p = spine_neighbors(spine, page_id, cards)
        ctx["prev_page"] = prev_p
        ctx["next_page"] = next_p

        md_chunk = sections.get(page_id, "")
        if page_id == "full":
            ctx["body_html"] = inject_narratives_into_full(full_body, env, base_path, cards, sections)
            ctx["demos_meta_json"] = json.dumps(
                load_json(ROOT / "data" / "interactions" / "demos.json").get("demos", {}),
                separators=(",", ":"),
            )
        elif page_id == "patterns":
            ctx["pattern_cards"] = pattern_cards
            ctx["checklist_count"] = checklist_count
            intro = sections.get("patterns", "")
            lead_m = re.search(r"^## [^\n]+\n\n(.+?)(?:\n\n|\Z)", intro, re.DOTALL | re.M)
            ctx["page_lead"] = (
                lead_m.group(1).strip().split("\n\n")[0].strip()
                if lead_m
                else "Eleven patterns along the flow of agentic work."
            )
        elif tpl == "pattern":
            nar_tpl = apply_pattern_narrative_ctx(ctx, page_id, pinfo, md_chunk, cards)
            ctx["pattern_tpl"] = nar_tpl
            if nar_tpl == "pattern":
                body = html_for_markdown(md_chunk) if md_chunk else ""
                fields = extract_pattern_fields(body)
                ctx.update(fields)
                explainer = extract_pattern_why_when(md_chunk)
                ctx["why_when_html"] = explainer
                ctx["pattern_explainer_html"] = explainer
                ctx["demo_previews"] = {
                    d: demo_preview_path(d) for d in pinfo.get("demos", []) if demo_preview_path(d)
                }
                demos_interactions = load_json(ROOT / "data" / "interactions" / "demos.json").get(
                    "demos", {}
                )
                page_demos = pinfo.get("demos", [])
                contrast = extract_contrast_lists(body)
                demo_meta: dict[str, dict] = {}
                for d in page_demos:
                    if d not in demos_interactions:
                        continue
                    entry = dict(demos_interactions[d])
                    if contrast["do"] or contrast["dont"]:
                        entry["contrast"] = contrast
                    demo_meta[d] = entry
                ctx["demo_meta_json"] = json.dumps(demo_meta, separators=(",", ":"))
                ctx["demo_labels"] = DEMO_TAB_LABELS
                ctx["demo_captions"] = DEMO_CAPTION_LABELS
                ctx["demo_captions_json"] = json.dumps(DEMO_CAPTION_LABELS, separators=(",", ":"))
                idx = PATTERN_SLUGS.index(page_id) + 1
                ctx["pattern_index"] = idx
                ctx["workflow_ticks"] = [
                    {
                        "index": n + 1,
                        "number": cards["patterns"][PATTERN_SLUGS[n]]["number"],
                        "slug": PATTERN_SLUGS[n],
                        "title": cards["patterns"][PATTERN_SLUGS[n]]["title"],
                        "short_title": PATTERN_RAIL_SHORT.get(
                            PATTERN_SLUGS[n], cards["patterns"][PATTERN_SLUGS[n]]["title"]
                        ),
                        "current": PATTERN_SLUGS[n] == page_id,
                    }
                    for n in range(11)
                ]
                ctx["related_cards"] = pattern_related_cards(page_id, pinfo, cards)
                ctx["cover_base"] = cover_base(pinfo.get("illustrationId"))
        else:
            ctx["subnav"] = None
            if page_id not in ("what-is-ax", "principles", "state-vocabulary", "patterns", "market"):
                ctx["body_html"] = html_for_markdown(md_chunk) if md_chunk else ""
            if page_id == "market":
                ctx["body_html"] = ""
                ctx["market_deep"] = parse_market_deep_read(md_chunk or "")
            if page_id == "what-is-ax":
                wia_md = sections.get("what-is-ax", "")
                shared = what_is_ax_interaction_ctx(wia_md, cards, sections)
                ctx.update(shared)
                ctx["four_changes_merged"] = build_four_changes_merged()
                ctx["body_html"] = ""
                if WHAT_IS_AX_NARRATIVE_PATH.exists():
                    ctx["wia_narrative"] = prepare_what_is_ax_narrative(
                        load_json(WHAT_IS_AX_NARRATIVE_PATH), base_path
                    )
                else:
                    ctx["wia_narrative"] = {"sections": [], "transition": None}
            if page_id == "principles":
                principles_items = build_principles_items(pinfo, sections, cards, pages_data["pages"])
                ctx["principles_items"] = principles_items
                ctx["principle_cards"] = [
                    {
                        "id": p["id"],
                        "number": p["number"],
                        "title": p["title"],
                        "oneLine": principle_one_line(p["id"]) or p["title"],
                        "imageSrc": p["imageSrc"],
                        "imageHasFile": p["imageHasFile"],
                    }
                    for p in principles_items
                ]
            if pinfo.get("template") == "principle-detail":
                parent = pages_data["pages"]["principles"]
                all_items = build_principles_items(parent, sections, cards, pages_data["pages"])
                ref = pinfo.get("principleRef", "")
                item = next((x for x in all_items if x["id"] == ref), None)
                if not item:
                    raise SystemExit(f"Unknown principle ref {ref!r}")
                idx = next(i for i, x in enumerate(all_items) if x["id"] == ref)
                prev_p = all_items[idx - 1] if idx > 0 else None
                next_p = all_items[idx + 1] if idx < len(all_items) - 1 else None
                frames = compare_frames(item["id"])
                ctx["principle_without_html"] = frames["without_html"]
                ctx["principle_with_html"] = frames["with_html"]
                ctx["principle"] = item
                title = f"{item['number']} {item['title']}"
                ctx["page"]["title"] = title
                ctx["page_title"] = f"{title} · AX Guidebook"
                ctx["meta_description"] = item["share_quote"]
                ctx["prev_principle"] = (
                    {"href": f"principles/{prev_p['id']}/", "label": f"{prev_p['number']} {prev_p['title']}"}
                    if prev_p
                    else None
                )
                ctx["next_principle"] = (
                    {"href": f"principles/{next_p['id']}/", "label": f"{next_p['number']} {next_p['title']}"}
                    if next_p
                    else None
                )
            if page_id == "checklist":
                cl = enrich_checklist(
                    load_json(ROOT / "data" / "interactions" / "checklist.json")
                )
                ctx["checklist_json"] = json.dumps(cl)
            if page_id in ("state-vocabulary", "market", "checklist", "sources", "what-is-ax"):
                hero_map = {
                    "state-vocabulary": ("2.8", "principle"),
                    "market": ("3.11", "pattern"),
                    "checklist": ("3.5", "pattern"),
                    "sources": ("3.8", "pattern"),
                    "what-is-ax": ("3.1", "pattern"),
                }
                num, kind = hero_map[page_id]
                if kind == "principle":
                    ctx["content_hero_src"], ctx["content_hero_has"] = principle_image(num)
                else:
                    ctx["content_hero_src"], ctx["content_hero_has"] = pattern_image(num)
            if page_id == "what-is-ax":
                ctx["wia_split_illus_src"], ctx["wia_split_illus_has"] = pattern_image("3.3")
                ctx["wia_opinion_illus_src"], ctx["wia_opinion_illus_has"] = pattern_image("3.7")
                ctx["wia_mid_illus_src"], ctx["wia_mid_illus_has"] = pattern_image("3.9")
            if page_id == "market":
                ctx["market_inline_src"], ctx["market_inline_has"] = principle_image("2.5")
                ctx["market_aside_src"], ctx["market_aside_has"] = pattern_image("3.10")
            if page_id == "state-vocabulary":
                ctx["state_inline_src"], ctx["state_inline_has"] = pattern_image("3.3")
            if page_id == "state-vocabulary":
                sv = sections.get("state-vocabulary", "")
                names_m = re.search(
                    r"### 4\.1 Shared state names\s+(.*?)(?=### 4\.2|\Z)",
                    sv,
                    re.DOTALL,
                )
                copy_m = re.search(
                    r"### 4\.2 How to write agent copy\s+(.*?)(?=##|\Z)",
                    sv,
                    re.DOTALL,
                )
                if names_m:
                    intro = names_m.group(1).strip().split("\n\n")[0].strip()
                    ctx["names_intro_html"] = intro_paragraph_html(intro)
                else:
                    ctx["names_intro_html"] = ""
                if copy_m:
                    intro = copy_m.group(1).strip().split("\n\n")[0].strip()
                    ctx["copy_intro_html"] = intro_paragraph_html(intro)
                else:
                    ctx["copy_intro_html"] = ""
                ctx["state_vocab_rows"] = build_state_vocab_rows()
                ctx["state_example_row"] = next(
                    (r for r in ctx["state_vocab_rows"] if r["id"] == "needs"),
                    ctx["state_vocab_rows"][4],
                )
                from ax_build.demos import demo_body_html  # noqa: WPS433

                ctx["d13_demo_html"] = demo_body_html("d13")

        if page_id == "patterns":
            page_tpl = "patterns.html"
        elif tpl == "pattern" and ctx.get("pattern_tpl") == "pattern-narrative":
            page_tpl = "pattern-narrative.html"
        elif tpl == "principle-detail":
            page_tpl = "principle-detail.html"
        else:
            page_tpl = f"{tpl}.html"
        out_file = f"{rel}index.html" if not rel.endswith(".html") else rel
        write_page(env, out_file, page_tpl, **ctx)

        # Optional markdown export
        md_out = OUT / rel / "index.md"
        md_out.parent.mkdir(parents=True, exist_ok=True)
        md_out.write_text(md_chunk or f"# {pinfo['title']}\n", encoding="utf-8")

    # 404
    ctx404 = base_ctx("landing", 0)
    ctx404["page_id"] = "404"
    ctx404["hash_redirect_script"] = hash_script
    write_page(env, "404.html", "404.html", **ctx404)

    emit_llms_txt(config["baseUrl"].rstrip("/"), base_path, cards, pages_data, spine)
    emit_sitemap(config["baseUrl"].rstrip("/"), base_path, pages_data)
    emit_robots(config["baseUrl"].rstrip("/"), base_path)
    verify_html_asset_cache_bust(OUT)

    demo_warnings = inject_site_dir(OUT)
    if demo_warnings:
        sample = "\n  ".join(demo_warnings[:12])
        raise SystemExit(f"Server-rendered demos missing HTML:\n  {sample}")

    layout_qa = (
        verify_pattern_narrative_pages(OUT)
        + verify_editorial_landing_pages(OUT)
        + verify_two_tone_statements(OUT)
        + verify_no_placeholder_copy(OUT)
        + verify_no_literal_entity_leaks(OUT)
    )
    if layout_qa:
        raise SystemExit(
            "Editorial layout QA failed:\n" + "\n".join(f"  - {e}" for e in layout_qa)
        )

    print(f"Built site to {OUT}")


if __name__ == "__main__":
    main()