"""Render Kettlewick wireframe demos for pattern pages."""
from __future__ import annotations

import json
from pathlib import Path

from ax_build import kettlewick_ui as kw
from ax_build.scenario_copy import SCENARIO_COPY

ROOT = Path(__file__).resolve().parents[2]

DEMO_SEE: dict[str, str] = {
    "d1": "Briefing, not prompting: goal, context chips, agent pick, scope line, then Delegate.",
    "d2": "Plan to approve: steps, touches list, editable assumption, draft-only boundary in cobalt.",
    "d2b": "Usage meter hits Ana's cap; the agent pauses and asks to continue or stop.",
    "d3": "Ana can leave: one status line, collapsed trace, pause or steer controls.",
    "d3b": "Mid run steering without throwing work away: pause, instruction, stop.",
    "d3c": "Outside the window: one lock-screen card when the agent needs Ana, not five pings.",
    "d4": "Four friction levels side by side; cobalt on the rung that needs approval now.",
    "d4b": "Needs input card blocks on one question while other steps keep moving.",
    "d5": "Review queue with flagged rows on top, inline edits, batch send for approved.",
    "d6": "Before and after revert: each row can roll back; sent mail marked honestly.",
    "d7": "Partial success: what saved, what failed, resume from the stop in cobalt.",
    "d8": "Authorship on the summary: agent mark, on behalf of, sources expanded.",
    "d8b": "AI marker opens why and sources on the health summary.",
    "d9": "Memory panel: rules with source; newest save highlighted in cobalt.",
    "d10a": "Handoff line in the trace between Research and Cleanup agents.",
    "d10b": "Two agents reach for the same batch; conflict surfaced in cobalt.",
    "d11": "Same button: human UI left, agent-readable labels right, shared names in cobalt.",
    "d12": "Glossary rail, task card, and notification share one state name.",
    "d13": "Agent copy before and after shared state vocabulary.",
}


def _copy_map(meta: dict) -> dict[str, str]:
    return {c["id"]: c["text"] for c in meta.get("copy", []) if c.get("id")}


def demo_body_html(demo_id: str, meta: dict | None = None) -> str:
    if meta is None:
        demos = json.loads((ROOT / "data" / "interactions" / "demos.json").read_text(encoding="utf-8"))
        meta = demos.get("demos", {}).get(demo_id, {})
    states = meta.get("states") or [{"id": "default", "label": "Default"}]
    default = meta.get("defaultState") or states[0]["id"]
    copy = _copy_map(meta)
    copy.update(SCENARIO_COPY.get(demo_id, {}))

    panels = []
    for st in states:
        sid = st["id"]
        panels.append(
            kw.panel(demo_id, sid, _panel_inner(demo_id, sid, copy), hidden=(sid != default))
        )

    inner = (
        kw.see_line(DEMO_SEE.get(demo_id, ""))
        + kw.state_tabs(demo_id, states, default)
        + "".join(panels)
    )
    body = kw.chrome_head(_nav_for(demo_id), _screen_for(demo_id)) + inner + kw.chrome_foot()
    return kw.wrap_article(demo_id, default, body)


def _nav_for(demo_id: str) -> str:
    if demo_id in ("d1", "d2", "d2b", "d5"):
        return "Pipeline"
    if demo_id in ("d11",):
        return "Home"
    return "Agents"


def _screen_for(demo_id: str) -> str:
    names = {
        "d1": "Delegate",
        "d2": "Plan review",
        "d2b": "Plan review",
        "d3": "Research session",
        "d3b": "Research session",
        "d3c": "Notification",
        "d4": "Approval ladder",
        "d4b": "Needs input",
        "d5": "Review queue",
        "d6": "Revert log",
        "d7": "Recovery",
        "d8": "Quarry Bay Foods",
        "d8b": "Quarry Bay Foods",
        "d9": "Memory",
        "d10a": "Sessions",
        "d10b": "Sessions",
        "d11": "Design system",
        "d12": "State vocabulary",
        "d13": "Agent copy",
    }
    return names.get(demo_id, "Agent session")


def _panel_inner(demo_id: str, state: str, copy: dict[str, str]) -> str:
    fn = {
        "d1": _d1,
        "d2": _d2,
        "d2b": _d2b,
        "d3": _d3,
        "d3b": _d3b,
        "d3c": _d3c,
        "d4": _d4,
        "d4b": _d4b,
        "d5": _d5,
        "d6": _d6,
        "d7": _d7,
        "d8": _d8,
        "d8b": _d8b,
        "d9": _d9,
        "d10a": _d10a,
        "d10b": _d10b,
        "d11": _d11,
        "d12": _d12,
        "d13": _d13,
    }.get(demo_id, _generic)
    return fn(state, copy)


def _d1(state: str, copy: dict) -> str:
    task = copy.get("placeholder", "Prep Q1 renewals: check accounts, fix contacts, draft emails.")
    scope = copy.get(
        "scope-line",
        "May read CRM records and draft emails. Cannot send or merge without approval.",
    )
    if state == "draft":
        body = (
            '<div class="kw-delegate-layout">'
            '<div class="kw-sheet kw-card">'
            '<label class="kw-field-label">Goal</label>'
            f'<textarea class="kw-field" rows="3">{kw.esc(task)}</textarea>'
            '<div class="kw-row" style="margin:8px 0">'
            + kw.chip("24 accounts · Q1")
            + kw.chip("Pricing sheet Dec")
            + '</div>'
            + f'<p class="kw-row">{kw.AGENT_HEX} Research agent</p>'
            + kw.focus_block(scope)
            + f'<div class="kw-row">{kw.btn("Delegate", cobalt=True)}</div>'
            + "</div>"
            + '<aside class="kw-sessions-panel"><h5>Sessions</h5><p class="kw-muted">None yet</p></aside>'
            + "</div>"
        )
    elif state == "received":
        body = (
            '<div class="kw-card">'
            f'<p class="ax-focus-inline">{kw.esc(copy.get("receipt", "Task received. Open Tasks."))}</p>'
            '<p class="kw-muted"><span class="kw-link">Open Tasks</span></p></div>'
        )
    else:
        body = f'<div class="kw-card"><p class="kw-warn">{kw.esc(copy.get("rejected", "Cannot take task."))}</p></div>'
    return body


def _d2(state: str, copy: dict) -> str:
    goal = copy.get("goal", "Check 24 renewal accounts and draft emails.")
    touches = copy.get("touches", "Will read CRM. Drafts only, nothing sent.")
    steps = (
        "<ol class='kw-steps'><li>Read account history</li><li>Clean duplicate contacts</li>"
        "<li>Draft renewal email per account</li><li>Queue for your review</li></ol>"
    )
    assumption = copy.get("assumption", "Prices include VAT. Tap to edit.")
    if state == "superseded":
        return f"<p>{kw.esc(copy.get('superseded', 'Plan superseded.'))}</p>{steps}"
    return (
        '<div class="kw-plan-layout">'
        f"<p><strong>Goal</strong> {kw.esc(goal)}</p>{steps}"
        '<p class="kw-muted"><strong>Touches</strong></p>'
        f"<p>{kw.esc(touches)}</p>"
        f'<p class="kw-field kw-field-static">{kw.esc(assumption)}</p>'
        + kw.focus_block("Drafts only. Nothing will be sent.")
        + f'<div class="kw-row">{kw.btn("Approve plan", cobalt=True)}{kw.btn("Edit plan")}</div>'
        "</div>"
    )


def _d2b(state: str, copy: dict) -> str:
    meter = 72 if state == "near" else (100 if state == "paused" else 45)
    paused = copy.get("paused", "Paused at your limit of 60 lookups.")
    est = copy.get("estimate", "Estimated: about 40 lookups. Stop at 60?")
    body = (
        f"<p>{kw.esc(est)}</p>"
        f'<div class="kw-meter" style="--pct:{meter}"><span></span></div>'
    )
    if state == "paused":
        body += kw.focus_block(paused) + f'<div class="kw-row">{kw.btn("Continue", cobalt=True)}{kw.btn("Finish partial")}</div>'
    else:
        body += f"<p class='kw-muted'>Within budget</p>"
    return kw.card(body)


def _d3(state: str, copy: dict) -> str:
    status = copy.get("status", "Reading account history (8 of 24)")
    if state == "stopped":
        status = copy.get("stopped", status)
    elif state == "paused":
        status = copy.get("pause", status)
    return (
        '<div class="kw-session-panel">'
        f'<p><span class="kw-badge">Working</span> {kw.esc(status)}</p>'
        '<details class="kw-trace-mini"><summary>Trace</summary><ol><li>Opened 24 accounts</li><li>Reading history</li></ol></details>'
        f'<div class="kw-steering-bar">{kw.btn("Pause")}{kw.btn("Add instruction", cobalt=True)}{kw.btn("Stop")}</div>'
        "</div>"
    )


def _d3b(state: str, copy: dict) -> str:
    msg = copy.get("pause" if state == "paused" else "stopped", "Steering this session")
    return (
        f"<p>{kw.esc(msg)}</p>"
        '<label class="kw-field-label">Add instruction</label>'
        '<input class="kw-field" value="Skip accounts under legal hold" />'
        f'<div class="kw-row">{kw.btn("Apply", cobalt=True)}</div>'
    )


def _d3c(state: str, copy: dict) -> str:
    if state == "quiet":
        text = copy.get("quiet", "3 agents working. None need you.")
        return f'<p class="kw-muted">{kw.esc(text)}</p>'
    if state == "several":
        text = "Research and Outreach need you: 2 questions"
    else:
        text = copy.get("needs", "Research agent needs you: 1 question")
    return (
        '<div class="kw-phone-mini">'
        '<p class="kw-muted">Lock screen · Fri 11:20</p>'
        '<div class="kw-card">'
        + kw.focus_block(text)
        + f'{kw.btn("Open Kettlewick", cobalt=True)}</div></div>'
    )


def _d4(state: str, copy: dict) -> str:
    return (
        '<div class="kw-ladder">'
        '<article class="kw-ladder-rung kw-card"><h5>Rung 1</h5><p class="kw-muted">Update note · trace only</p></article>'
        '<article class="kw-ladder-rung kw-card"><h5>Rung 2</h5><p>Merge 2 contacts</p><p class="kw-muted">Preview diff</p></article>'
        '<article class="kw-ladder-rung kw-card kw-rung-focus"><h5>Rung 3</h5>'
        "<p><strong>Merge 31 duplicate contacts?</strong></p>"
        '<p class="kw-muted">Revert each merge later</p>'
        f'<div class="kw-row">{kw.btn("Approve merges", cobalt=True)}</div></article>'
        '<article class="kw-ladder-rung kw-card"><h5>Rung 4</h5><p>Delete 31 records</p>'
        '<label class="kw-field-label">Type 31 contacts</label><input class="kw-field" placeholder="31 contacts" /></article>'
        "</div>"
    )


def _d4b(state: str, copy: dict) -> str:
    q = copy.get("question", "Which price applies to legacy plan accounts?")
    body = kw.focus_block(q)
    if state == "answered":
        body += '<p class="kw-ok">Recorded: use current pricing sheet.</p>'
    else:
        body += f'<div class="kw-row">{kw.btn("Answer", cobalt=True)}</div>'
    return kw.card(body)


def _d5(state: str, copy: dict) -> str:
    return (
        '<ul class="kw-review-queue">'
        '<li class="kw-review-row kw-review-row--focus"><span class="kw-flag">Review</span> Quarry Bay Foods email</li>'
        "<li>Standard renewal template · 16 rows</li>"
        '<li class="kw-muted">3 flagged uncertain</li></ul>'
        f'<div class="kw-row">{kw.btn("Send 17 approved", cobalt=True)}</div>'
    )


def _d6(state: str, copy: dict) -> str:
    return (
        '<div class="kw-split-compare">'
        '<div class="kw-split-col"><p class="kw-split-label">Before revert</p>'
        "<ul class='kw-log-mini'><li>Merge Kasia · <span class='kw-link'>Revert</span></li>"
        "<li>Merge Kasia · <span class='kw-link'>Revert</span></li>"
        "<li class='kw-muted'>17 emails sent</li></ul></div>"
        '<div class="kw-split-col"><p class="kw-split-label">After one revert</p>'
        "<ul class='kw-log-mini'><li class='kw-muted'>Merge reverted</li>"
        "<li>Merge Kasia · <span class='kw-link'>Revert</span></li>"
        "<li class='kw-muted'>17 emails · cannot revert</li></ul></div>"
        "</div>"
    )


def _d7(state: str, copy: dict) -> str:
    return (
        '<div class="kw-card">'
        '<p class="kw-warn">Billing sync failed after retry.</p>'
        "<p>21 summaries saved · 17 emails queued</p>"
        f'<div class="kw-row">{kw.btn("Resume from step 8", cobalt=True)}{kw.btn("Continue without billing")}</div></div>'
    )


def _d8(state: str, copy: dict) -> str:
    return (
        f'<p class="kw-row ax-focus-inline">{kw.AGENT_HEX} Edited by Cleanup agent · Ana Kim</p>'
        '<p>Health summary <span class="kw-ai-tag">AI</span></p>'
        '<details open><summary class="kw-muted">Sources</summary><ul><li>CRM notes</li><li>Last call</li></ul></details>'
    )


def _d8b(state: str, copy: dict) -> str:
    pop = copy.get("popover", "Summarized from CRM notes and last call.")
    body = (
        '<p>Health summary <span class="kw-ai-tag">AI</span></p>'
        f'<div class="kw-popover ax-focus-inline">{kw.esc(pop)}</div>'
        f'<p class="kw-muted">{kw.esc(copy.get("sources", ""))}</p>'
    )
    if state == "edited":
        body += f"<p>{kw.esc(copy.get('edited', ''))}</p>"
    return body


def _d9(state: str, copy: dict) -> str:
    if state == "forgotten":
        line = "Removed: invoices go to finance@ first"
        focus = ""
    elif state == "paused-task":
        line = "Excluded for this Cleanup run only"
        focus = ""
    else:
        line = copy.get("using", "Remembering: invoices go to finance@ first")
        focus = "kw-memory-row--focus"
    return (
        '<div class="kw-memory-panel">'
        f'<div class="kw-memory-row {focus}"><p class="ax-focus-inline">{kw.esc(line)}</p>'
        '<p class="kw-muted">Source: Ana · Thu 14:20 · <span class="kw-link">Remove</span></p></div>'
        '<p class="kw-muted">Older rules collapsed in panel</p></div>'
    )


# Fix _d9 duplicate function - I need to clean demos.py

def _d10a(state: str, copy: dict) -> str:
    handoff = copy.get(
        "handoff",
        "Research agent finished. Cleanup agent is fixing contact data for 22 accounts.",
    )
    if state == "waiting":
        handoff = copy.get("waiting", "Outreach agent waiting on Cleanup.")
    return (
        f"<p>{kw.esc(handoff)}</p>"
        '<ul class="kw-trace-mini">'
        "<li>Research agent · 21 summaries</li>"
        '<li class="kw-handoff-line ax-focus-inline">Handoff → Cleanup agent</li>'
        "<li>Cleanup agent · merging</li><li>Outreach agent · queued</li></ul>"
    )


def _d10b(state: str, copy: dict) -> str:
    conflict = copy.get("conflict", "Two agents selected the same 24 accounts.")
    body = kw.focus_block(conflict)
    if state.startswith("resolved"):
        body += "<p class='kw-ok'>Recorded in revert log.</p>"
    else:
        body += f'<div class="kw-row">{kw.btn("Keep Ana\'s scope")}{kw.btn("Keep agent\'s scope", cobalt=True)}</div>'
    return body


def _d11(state: str, copy: dict) -> str:
    return (
        '<div class="kw-ds-split">'
        '<div class="kw-ds-human"><p class="kw-field-label">Button</p>'
        '<button type="button" class="kw-btn kw-btn-secondary">Approve merges</button></div>'
        '<div class="kw-ds-agent"><p class="kw-field-label">Agent read</p>'
        '<ul class="kw-agent-spec">'
        '<li><span class="ax-focus-inline">role=button</span> name=Approve merges</li>'
        "<li>state=default | disabled</li>"
        "<li>action=submit_approval</li></ul></div></div>"
    )


def _d12(state: str, copy: dict) -> str:
    return (
        '<div class="kw-board-panel">'
        '<div class="kw-glossary"><span class="kw-badge">Needs input</span>'
        '<span class="kw-muted">Working · Waiting</span></div>'
        '<div class="kw-card"><span class="kw-badge kw-badge--focus">Needs input</span> Research agent</div>'
        "</div>"
    )


def _d13(state: str, copy: dict) -> str:
    key = "before" if state == "before" else "after"
    return f'<p>{kw.esc(copy.get(key, "Almost done with your request."))}</p>'


def _generic(state: str, copy: dict) -> str:
    text = next(iter(copy.values()), "Agent UI demo")
    return f"<p>{kw.esc(text)}</p>"


def inject_demo_html_into_narrative(narrative: dict, demos_meta: dict) -> dict:
    out = dict(narrative)
    sections = []
    for sec in out.get("sections", []):
        sec = dict(sec)
        if sec.get("type") == "demo":
            did = sec.get("id", "")
            sec["demo_html"] = demo_body_html(did, demos_meta.get(did, {}))
        sections.append(sec)
    out["sections"] = sections
    return out


def inject_site_dir(site_dir: Path) -> list[str]:
    return []


def wireframe_sheet_html() -> str:
    """All D1–D11 frames for contact sheet export."""
    demos = json.loads((ROOT / "data" / "interactions" / "demos.json").read_text(encoding="utf-8"))["demos"]
    order = [f"d{i}" for i in range(1, 12)]
    if "d2b" in demos:
        order = ["d1", "d2", "d2b", "d3", "d3b", "d3c", "d4", "d4b", "d5", "d6", "d7", "d8", "d8b", "d9", "d10a", "d10b", "d11"]
    parts = []
    for did in order:
        if did not in demos:
            continue
        parts.append(
            f'<section class="wireframe-sheet-item"><h2 class="wireframe-sheet-label">{did.upper()}</h2>'
            f'{demo_body_html(did, demos[did])}</section>'
        )
    return '<div class="wireframe-sheet">' + "".join(parts) + "</div>"