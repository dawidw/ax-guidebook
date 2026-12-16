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
    "d4": "One screen at a time; tabs switch rung 0–3. Cobalt marks where Ana must act.",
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

    if demo_id == "d4":
        return _demo_d4_html(states, default, copy)

    panels = []
    for st in states:
        sid = st["id"]
        panels.append(
            kw.panel(demo_id, sid, _panel_inner(demo_id, sid, copy), hidden=(sid != default))
        )

    window = (
        kw.chrome_head(_nav_for(demo_id), _screen_for(demo_id))
        + kw.state_tabs(demo_id, states, default)
        + "".join(panels)
        + kw.chrome_foot()
    )
    caption = kw.see_line(DEMO_SEE.get(demo_id, ""))
    return kw.wrap_article(demo_id, default, caption + window)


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
            + kw.focus_block(copy.get("receipt", "Task received. Research agent is building a plan."))
            + '<p class="kw-muted"><span class="kw-link">Open Tasks</span> · receipt stays visible</p></div>'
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
        return (
            '<div class="kw-plan-layout">'
            f"<p class='kw-warn'>{kw.esc(copy.get('superseded', 'Plan superseded.'))}</p>"
            f"{steps}</div>"
        )
    if state == "approved":
        return (
            '<div class="kw-plan-layout">'
            '<p><span class="kw-badge kw-badge-ok">Approved</span> Work started</p>'
            f"<p class='kw-muted'>{kw.esc(goal)}</p>{steps}</div>"
        )
    if state == "edited":
        return (
            '<div class="kw-plan-layout">'
            '<p><span class="kw-badge">Edited</span> Ana changed step 2</p>'
            f"<p><strong>Goal</strong> {kw.esc(goal)}</p>{steps}"
            f'<div class="kw-row">{kw.btn("Confirm plan", cobalt=True)}</div></div>'
        )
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
    badge = "Working"
    status = copy.get("status", "Reading account history (8 of 24)")
    if state == "queued":
        badge, status = "Queued", copy.get("waiting", "Task received, not started yet.")
    elif state == "needs-input":
        badge, status = "Needs input", copy.get("needs", "Which price applies to legacy plan accounts?")
    elif state == "paused":
        badge, status = "Paused", copy.get("pause", status)
    elif state == "stopped":
        badge, status = "Stopped", copy.get("stopped", status)
    elif state == "completed":
        badge, status = "Completed", "21 summaries saved · queue ready for review"
    elif state == "failed":
        badge, status = "Failed", "Billing sync failed · partial work kept"
    badge_cls = "kw-badge--focus" if badge == "Needs input" else ""
    return (
        '<div class="kw-session-panel">'
        f'<p><span class="kw-badge {badge_cls}">{badge}</span> {kw.esc(status)}</p>'
        '<details class="kw-trace-mini"><summary>Trace</summary>'
        "<ol><li>Opened 24 accounts</li><li>Reading history (8 of 24)</li><li>Drafting emails (queued)</li></ol>"
        "</details>"
        f'<div class="kw-steering-bar">{kw.btn("Pause")}{kw.btn("Add instruction", cobalt=True)}{kw.btn("Stop")}</div>'
        '<p class="kw-muted"><span class="kw-link">Open from Tasks</span> · same view as notification</p>'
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


_D4_RUNGS = {
    "rung0": ("Rung 0", "Add note on 24 accounts", "Recorded in trace only · no dialog"),
    "rung1": ("Rung 1", "Merge 2 contacts", "Preview diff · scoped trust for this task"),
    "rung2": ("Rung 2", "Merge 31 duplicate contacts?", "Show list · Approve, Edit, or Reject"),
    "rung3": ("Rung 3", "Delete 31 contact records", "Irreversible · type 31 contacts to confirm"),
}


def _d4_friction_tablist(states: list, default: str) -> str:
    tabs = ['<div class="kw-ladder-friction">']
    tabs.append('<p class="kw-ladder-axis">Friction rises with risk</p>')
    tabs.append('<div class="kw-ladder-strip ax-demo-tabs" role="tablist" aria-label="Friction rises with risk">')
    for st in states:
        sid = st["id"]
        label = st.get("label") or _D4_RUNGS.get(sid, ("", "", ""))[0]
        active = " is-active" if sid == default else ""
        sel = "true" if sid == default else "false"
        tabs.append(
            f'<button type="button" class="kw-ladder-strip-item ax-demo-tab{active}" '
            f'data-demo-tab="d4" data-state="{kw.esc(sid)}" role="tab" aria-selected="{sel}">'
            f"{kw.esc(label)}</button>"
        )
    tabs.append("</div></div>")
    return "".join(tabs)


def _d4_ladder_compare() -> str:
    return (
        '<details class="kw-ladder-compare-fold"><summary class="kw-muted">'
        "Wrong pattern: same OK / Cancel everywhere</summary>"
        '<div class="kw-compare">'
        '<div class="kw-card kw-card-flat"><p><strong>Delete 31 contacts?</strong></p>'
        '<p class="kw-muted">Trains OK without reading.</p></div></div></details>'
    )


def _d4_body_only(state: str) -> str:
    sid = state if state.startswith("rung") else "rung2"
    _, action, sub = _D4_RUNGS.get(sid, _D4_RUNGS["rung2"])
    return kw.card(
        f"<p><strong>{kw.esc(action)}</strong></p>"
        f"<p class='kw-muted'>{kw.esc(sub)}</p>"
        + (
            kw.focus_block("Approve merges for these 31 pairs?")
            if sid == "rung2"
            else ""
        )
        + (
            f'<div class="kw-row">{kw.btn("Approve merges", cobalt=True)}'
            f'{kw.btn("Edit")}{kw.btn("Reject")}</div>'
            if sid == "rung2"
            else ""
        )
        + (
            '<label class="kw-field-label">Type 31 contacts</label>'
            '<input class="kw-field" placeholder="31 contacts" />'
            if sid == "rung3"
            else ""
        )
    )


def _demo_d4_html(states: list, default: str, copy: dict) -> str:
    panels = []
    for st in states:
        sid = st["id"]
        panels.append(kw.panel("d4", sid, _d4_body_only(sid), hidden=(sid != default)))
    ladder = _d4_friction_tablist(states, default) + "".join(panels) + _d4_ladder_compare()
    window = kw.chrome_head(_nav_for("d4"), _screen_for("d4")) + ladder + kw.chrome_foot()
    caption = kw.see_line(DEMO_SEE["d4"])
    return kw.wrap_article("d4", default, caption + window)


def _d4(state: str, copy: dict) -> str:
    sid = state if state.startswith("rung") else "rung2"
    demos = json.loads((ROOT / "data" / "interactions" / "demos.json").read_text(encoding="utf-8"))
    states = demos["demos"]["d4"]["states"]
    return _d4_friction_tablist(states, sid) + _d4_body_only(sid) + _d4_ladder_compare()


def _d4b(state: str, copy: dict) -> str:
    q = copy.get("question", "Which price applies to legacy plan accounts?")
    body = kw.focus_block(q)
    if state == "answered":
        body += '<p class="kw-ok">Recorded: use current pricing sheet.</p>'
    else:
        body += f'<div class="kw-row">{kw.btn("Answer", cobalt=True)}</div>'
    return kw.card(body)


def _d5(state: str, copy: dict) -> str:
    flag = kw.esc(copy.get("flag", "Legacy plan pricing does not match the sheet."))
    return (
        '<p class="kw-plan-bar"><strong>18 drafts</strong> · 3 flagged · reviewed 6 of 18</p>'
        '<ul class="kw-review-queue">'
        f'<li class="kw-review-row kw-review-row--focus"><span class="kw-flag">Flagged</span> Quarry Bay Foods · {flag}</li>'
        "<li>Northwind renewal · approved</li>"
        "<li>Harborview renewal · approved</li>"
        '<li class="kw-muted">+15 unflagged waiting</li></ul>'
        f'<div class="kw-row">{kw.btn("Approve", person=True)}{kw.btn("Edit")}{kw.btn("Skip")}</div>'
        f'<div class="kw-row">{kw.btn("Send 17 approved", cobalt=True)}</div>'
        f'<p class="kw-muted">{kw.esc(copy.get("batch", ""))}</p>'
    )


def _d6(state: str, copy: dict) -> str:
    run = (
        '<header class="kw-run-header">'
        f"{kw.AGENT_HEX}<span>Cleanup agent · Q1 renewals · started Thu 10:40 by Ana Kim</span></header>"
    )
    return (
        run
        + '<div class="kw-split-compare">'
        '<div class="kw-split-col"><p class="kw-split-label">Before revert</p>'
        "<ul class='kw-log-mini'>"
        "<li>Merge Kasia Nowak duplicates · <span class='kw-link'>Revert</span></li>"
        "<li>Merge Kasia Nowak duplicates · <span class='kw-link'>Revert</span></li>"
        "<li class='kw-muted'>17 renewal emails sent · cannot revert</li></ul></div>"
        '<div class="kw-split-col"><p class="kw-split-label">After one revert</p>'
        "<ul class='kw-log-mini'>"
        "<li class='kw-ok'>Merge reverted · contacts restored</li>"
        "<li>Merge Kasia Nowak · <span class='kw-link'>Revert</span></li>"
        "<li class='kw-muted'>17 emails sent · irreversible</li></ul></div>"
        "</div>"
    )


def _d7(state: str, copy: dict) -> str:
    return (
        '<div class="kw-split-compare">'
        '<div class="kw-split-col"><p class="kw-split-label">Succeeded</p>'
        "<ul class='kw-log-mini'><li>21 account summaries</li><li>17 emails queued for review</li></ul></div>"
        '<div class="kw-split-col"><p class="kw-split-label">Failed</p>'
        '<p class="kw-warn">Billing sync · no response after retry</p>'
        + kw.focus_block("Resume from step 8 or continue without billing sync.")
        + f'<div class="kw-row">{kw.btn("Resume from step 8", cobalt=True)}{kw.btn("Continue without billing")}</div>'
        "</div></div>"
    )


def _d8(state: str, copy: dict) -> str:
    return (
        '<div class="kw-account-panel">'
        '<p class="kw-muted">Quarry Bay Foods · account record</p>'
        f'<p class="kw-row ax-focus-inline">{kw.AGENT_HEX} Edited by Cleanup agent · on behalf of Ana Kim</p>'
        '<p>Health summary <span class="kw-ai-tag">AI</span></p>'
        '<p class="kw-field kw-field-static">Renewal risk moderate. Finance flagged invoicing delay.</p>'
        '<details open><summary class="kw-muted">Sources</summary>'
        "<ul><li>CRM notes · Tue</li><li>Last call transcript</li></ul></details>"
        '<p class="kw-muted"><span class="kw-link">View session</span></p></div>'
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
        '<p class="kw-muted">Same control · two surfaces</p>'
        '<div class="kw-ds-split">'
        '<div class="kw-ds-human"><p class="kw-field-label">Human UI</p>'
        '<button type="button" class="kw-btn kw-btn-secondary">Approve merges</button>'
        '<p class="kw-muted">Visible label people read</p></div>'
        '<div class="kw-ds-agent"><p class="kw-field-label">Agent-readable</p>'
        '<ul class="kw-agent-spec">'
        '<li><span class="ax-focus-inline">role=button</span> · name=Approve merges</li>'
        "<li>state=default</li>"
        '<li><span class="ax-focus-inline">action=submit_approval</span></li>'
        "<li>shared_state=Needs input</li></ul></div></div>"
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


WIRE_SHEET_ORDER: list[tuple[str, str | list[str]]] = [
    ("D1", "d1"),
    ("D2", "d2"),
    ("D3", "d3"),
    ("D4", "d4"),
    ("D5", "d5"),
    ("D6", "d6"),
    ("D7", "d7"),
    ("D8", "d8"),
    ("D9", "d9"),
    ("D10", ["d10a", "d10b"]),
    ("D11", "d11"),
]


def wireframe_sheet_html() -> str:
    """D1–D11 Kettlewick frames for contact sheet export."""
    demos = json.loads((ROOT / "data" / "interactions" / "demos.json").read_text(encoding="utf-8"))["demos"]
    parts = []
    for label, ids in WIRE_SHEET_ORDER:
        if isinstance(ids, str):
            ids = [ids]
        inner = ""
        for did in ids:
            if did not in demos:
                continue
            sub = f'<p class="wireframe-sheet-sublabel">{did.upper()}</p>' if len(ids) > 1 else ""
            inner += sub + demo_body_html(did, demos[did])
        if inner:
            parts.append(
                f'<section class="wireframe-sheet-item"><h2 class="wireframe-sheet-label">{label}</h2>{inner}</section>'
            )
    return '<div class="wireframe-sheet">' + "".join(parts) + "</div>"