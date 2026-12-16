"""Render responsive product UI demos from data/interactions/demos.json (no legacy HTML)."""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

from ax_build.scenario_copy import SCENARIO_COPY  # noqa: E402

DEMO_SEE: dict[str, str] = {
    "d1": "Delegation is a briefing sheet with goal, context chips, agent pick, and a scope line before Delegate.",
    "d2": "A plan to approve: steps, what the agent will touch, and an editable assumption with a draft-only boundary.",
    "d2b": "A usage cap that pauses the run and asks whether to continue past the person's limit.",
    "d3": "Background work: status, expandable trace, and pause or steer controls while Ana is elsewhere.",
    "d3b": "Steering mid run: pause, add instruction, or stop without discarding progress.",
    "d3c": "Outside the app: one notification when the agent needs Ana, not a stack of pings.",
    "d4": "The approval ladder: four actions from silent trace to typed confirmation, with the ask highlighted.",
    "d4b": "Needs input: one blocking question while the rest of the work keeps moving.",
    "d5": "Review queue: flagged items on top, inline edits, and a batch send for approved rows.",
    "d6": "Revert log: each change can roll back, with honest can't revert on sent email.",
    "d7": "Partial failure: what succeeded, what failed, and resume from the stop point.",
    "d8": "Authorship on the result: agent mark, on behalf of, and sources behind the summary.",
    "d8b": "AI marker plus explainability: popover with why and sources on the health summary.",
    "d9": "Controlled memory: rules with source, pause, or remove, with the newest rule highlighted.",
    "d10a": "Handoff trace: one agent finishes and the next picks up with a clear line between them.",
    "d10b": "Two agents reach for the same batch; conflict surfaced before damage.",
    "d11": "Same component for human scan and agent read: UI on the left, labeled parts on the right.",
    "d12": "Shared state vocabulary mirrored on card, glossary rail, and example copy.",
    "d13": "Agent copy before and after applying the shared state names.",
}


def _esc(text: str) -> str:
    return html.escape(text or "")


def _copy_map(meta: dict) -> dict[str, str]:
    return {c["id"]: c["text"] for c in meta.get("copy", []) if c.get("id")}


def _kw_chrome_head(active_nav: str = "Agents", screen: str = "Agent session") -> str:
    items = ("Home", "Pipeline", "Contacts", "Inbox", "Agents")
    nav = "".join(
        f'<span class="kw-nav-item{" is-active" if label == active_nav else ""}">{label}</span>'
        for label in items
    )
    return (
        '<div class="kw-stage">'
        '<div class="kw-window">'
        '<div class="kw-window-bar" aria-hidden="true"><span></span><span></span><span></span>'
        '<span class="kw-window-title">Kettlewick</span></div>'
        '<div class="kw-shell">'
        f'<aside class="kw-side"><div class="kw-wordmark">Kettlewick</div><nav class="kw-nav">{nav}</nav>'
        '<p class="kw-side-foot">Fernlight · 380 accounts</p></aside>'
        '<div class="kw-main">'
        '<header class="kw-topbar">'
        f'<div class="kw-topbar-left"><h3 class="kw-screen-title">{_esc(screen)}</h3>'
        '<p class="kw-topbar-sub">Thu 10 Dec · Ana Kim</p></div>'
        '<div class="kw-topbar-actions"><span class="kw-agent-hex" aria-hidden="true">'
        '<svg viewBox="0 0 16 16" width="14" height="14"><polygon points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>'
        "</span></div></header>"
        '<div class="kw-main-body">'
    )


def _kw_chrome_foot() -> str:
    return "</div></div></div></div></div>"


def demo_body_html(demo_id: str, meta: dict | None = None) -> str:
    if meta is None:
        demos = json.loads((ROOT / "data" / "interactions" / "demos.json").read_text(encoding="utf-8"))
        meta = demos.get("demos", {}).get(demo_id, {})
    states = meta.get("states") or []
    default = meta.get("defaultState") or (states[0]["id"] if states else "default")
    copy = _copy_map(meta)
    copy.update(SCENARIO_COPY.get(demo_id, {}))

    state_tabs = ""
    if len(states) > 1:
        tabs = []
        for st in states:
            sid = st["id"]
            active = " is-active" if sid == default else ""
            tabs.append(
                f'<button type="button" class="ax-demo-tab{active}" data-demo-tab="{_esc(demo_id)}" '
                f'data-state="{_esc(sid)}" role="tab" aria-selected="{"true" if sid == default else "false"}">'
                f'{_esc(st.get("label", sid))}</button>'
            )
        state_tabs = f'<div class="ax-demo-tabs" role="tablist">{"".join(tabs)}</div>'

    panels = []
    for st in states:
        sid = st["id"]
        hidden_attr = "" if sid == default else " hidden"
        panels.append(
            f'<div class="ax-demo-panel"{hidden_attr} data-demo-panel="{_esc(demo_id)}" data-state="{_esc(sid)}" role="tabpanel">'
            f'{_panel_inner(demo_id, sid, meta, copy)}'
            f"</div>"
        )

    see = DEMO_SEE.get(demo_id, "")
    see_html = (
        f'<p class="ax-demo-see"><span class="ax-demo-see-label">What you are seeing:</span> {_esc(see)}</p>'
        if see
        else ""
    )
    chrome = _kw_chrome_head()
    inner = f"{see_html}{state_tabs}{''.join(panels)}"
    return (
        f'<article class="ax-demo kw-demo" data-ax-demo="{_esc(demo_id)}" data-default-state="{_esc(default)}">'
        f"{chrome}{inner}{_kw_chrome_foot()}"
        f"</article>"
    )


def _panel_inner(demo_id: str, state: str, meta: dict, copy: dict[str, str]) -> str:
    builders = {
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
    }
    fn = builders.get(demo_id, _generic)
    return fn(state, copy, meta)


def _card(title: str, body: str, footer: str = "") -> str:
    foot = f'<footer class="ax-ui-card-foot">{footer}</footer>' if footer else ""
    title_html = f'<h3 class="ax-ui-card-title">{_esc(title)}</h3>' if title else ""
    return (
        f'<div class="ax-ui-card">'
        f"{title_html}"
        f'<div class="ax-ui-card-body">{body}</div>{foot}</div>'
    )


def _d1(state: str, copy: dict, meta: dict) -> str:
    task = copy.get("placeholder", "Prep Q1 renewals: check accounts, fix contacts, draft emails.")
    scope = copy.get("scope-line", "May read CRM records and draft emails. Cannot send or merge without approval.")
    receipt = copy.get("receipt", "")
    rejected = copy.get("rejected", "")
    if state == "draft":
        body = (
            f'<label class="ax-ui-field"><span class="ax-ui-label">Goal</span>'
            f'<textarea class="ax-ui-input" rows="3">{_esc(task or copy.get("placeholder", ""))}</textarea></label>'
            f'<div class="ax-ui-chips"><span class="ax-ui-chip">24 accounts · Q1 renewals</span>'
            f'<span class="ax-ui-chip">Pricing sheet</span></div>'
            f'<p class="ax-ui-scope ax-focus">{_esc(scope)}</p>'
            f'<p class="ax-ui-muted">Research agent · delegated by Ana Kim</p>'
            f'<button type="button" class="ax-ui-btn ax-ui-btn-cobalt">Delegate</button>'
        )
    elif state == "received":
        body = f'<p class="ax-ui-success">{_esc(receipt)}</p><a class="ax-ui-link" href="#">Open Tasks</a>'
    else:
        body = f'<p class="ax-ui-warn">{_esc(rejected)}</p>'
    return _card("", body)


def _d2(state: str, copy: dict, meta: dict) -> str:
    goal = copy.get("goal", "Check 24 renewal accounts and draft emails.")
    touches = copy.get("touches", "Will read CRM. Will not send.")
    steps = (
        "<ol class='ax-ui-steps'><li>Read account history</li><li>Clean duplicate contacts</li>"
        "<li>Draft renewal email per account</li><li>Queue for your review</li></ol>"
    )
    if state == "superseded":
        body = f"<p>{_esc(copy.get('superseded', 'Skipped a step.'))}</p>{steps}"
    else:
        body = (
            f"<p><strong>Goal:</strong> {_esc(goal)}</p>{steps}"
            f"<p class='ax-ui-muted'>{_esc(touches)}</p>"
            f"<p class='ax-ui-note'>{_esc(copy.get('assumption', ''))}</p>"
            f'<div class="ax-ui-row"><button type="button" class="ax-ui-btn ax-ui-btn-primary">Start</button>'
            f'<button type="button" class="ax-ui-btn">Edit plan</button></div>'
        )
    return _card("Plan and scope", body)


def _d2b(state: str, copy: dict, meta: dict) -> str:
    est = copy.get("estimate", "Estimated: about 40 lookups. Stop at 60?")
    paused = copy.get("paused", "Paused at your limit of 60.")
    meter = 72 if state == "near" else (100 if state == "paused" else 45)
    body = (
        f"<p>{_esc(est)}</p>"
        f'<div class="ax-ui-meter" style="--pct:{meter}"><span></span></div>'
        f"<p class='ax-ui-muted'>{_esc(paused if state == 'paused' else 'Within budget')}</p>"
    )
    return _card("Usage cap", body)


def _d3(state: str, copy: dict, meta: dict) -> str:
    status = copy.get("status", "Reading account history (8 of 24)")
    if state == "stopped":
        status = copy.get("stopped", status)
    elif state == "paused":
        status = copy.get("pause", status)
    body = (
        f'<p class="ax-ui-status"><span class="ax-ui-badge">Working</span> {_esc(status)}</p>'
        f"<details open><summary>Trace</summary><ul class='ax-ui-trace'>"
        f"<li>Opened 24 account list</li><li>Reading account history</li></ul></details>"
        f'<div class="ax-ui-row"><button type="button" class="ax-ui-btn">Pause</button>'
        f'<button type="button" class="ax-ui-btn">Add instruction</button>'
        f'<button type="button" class="ax-ui-btn">Stop</button></div>'
    )
    return _card("Background work", body)


def _d3b(state: str, copy: dict, meta: dict) -> str:
    msg = copy.get("pause" if state == "paused" else "stopped", "Steering controls")
    body = (
        f"<p>{_esc(msg)}</p>"
        f'<label class="ax-ui-field"><span class="ax-ui-label">Add instruction</span>'
        f'<input class="ax-ui-input" value="Skip accounts under legal hold" /></label>'
    )
    return _card("Steering", body)


def _d4(state: str, copy: dict, meta: dict) -> str:
    body = (
        "<p><strong>Merge 31 duplicate contacts?</strong></p>"
        "<p class='ax-ui-muted'>You can revert each merge later. Sending email cannot be undone.</p>"
        "<ul class='ax-ui-list'><li>31 merges selected</li><li>Preview diff available</li></ul>"
        '<div class="ax-ui-row"><button type="button" class="ax-ui-btn ax-ui-btn-primary">Approve merges</button>'
        '<button type="button" class="ax-ui-btn">Review one by one</button></div>'
    )
    return _card("Approval", body)


def _d5(state: str, copy: dict, meta: dict) -> str:
    rows = (
        "<ul class='ax-ui-queue'>"
        "<li><span class='ax-ui-flag'>Needs review</span> Quarry Bay Foods email</li>"
        "<li>Standard renewal · 16 more</li><li class='ax-ui-muted'>3 flagged uncertain</li></ul>"
    )
    body = rows + '<div class="ax-ui-row"><button type="button" class="ax-ui-btn ax-ui-btn-primary">Send 17 approved</button></div>'
    return _card("Review queue", body)


def _d6(state: str, copy: dict, meta: dict) -> str:
    body = (
        "<ul class='ax-ui-log'>"
        "<li>Merge Kasia Nowak · <button type='button' class='ax-ui-link-btn'>Revert</button></li>"
        "<li>Merge Kasia Nowak · <button type='button' class='ax-ui-link-btn'>Revert</button></li>"
        "<li class='ax-ui-muted'>Sent 17 emails · can't revert</li></ul>"
    )
    return _card("Revert log", body)


def _d7(state: str, copy: dict, meta: dict) -> str:
    body = (
        "<p class='ax-ui-warn'>Billing sync failed after retry.</p>"
        "<p>21 summaries are saved. 17 emails already queued.</p>"
        '<div class="ax-ui-row"><button type="button" class="ax-ui-btn ax-ui-btn-primary">Retry sync</button>'
        '<button type="button" class="ax-ui-btn">Continue without billing update</button></div>'
    )
    return _card("Recovery", body)


def _d8(state: str, copy: dict, meta: dict) -> str:
    body = (
        "<p><span class='ax-ui-agent-mark' aria-hidden='true'></span> Edited by Cleanup agent, on behalf of Ana Kim</p>"
        "<p>Health summary <span class='ax-ui-ai-tag'>AI</span></p>"
        "<p class='ax-ui-muted'>Sources: CRM notes, last call transcript</p>"
    )
    return _card("Identity", body)


def _d3c(state: str, copy: dict, meta: dict) -> str:
    if state == "quiet":
        text = copy.get("quiet", "3 agents working. None need you.")
    elif state == "several":
        text = "Research and Outreach agents need you: 2 questions"
    else:
        text = copy.get("needs", "Research agent needs you: 1 question")
    body = f'<p class="ax-ui-status">{_esc(text)}</p><a class="ax-ui-link" href="#">Open Kettlewick</a>'
    return _card("Outside the window", body)


def _d4b(state: str, copy: dict, meta: dict) -> str:
    q = copy.get("question", "")
    body = f"<p>{_esc(q)}</p>"
    if state == "answered":
        body += '<p class="ax-ui-success">Recorded: use current pricing sheet for legacy accounts.</p>'
    else:
        body += '<div class="ax-ui-row"><button type="button" class="ax-ui-btn ax-ui-btn-primary">Answer</button></div>'
    return _card("Needs input", body)


def _d8b(state: str, copy: dict, meta: dict) -> str:
    body = (
        f"<p>Quarry Bay Foods health summary <span class='ax-ui-ai-tag'>AI</span></p>"
        f"<p class='ax-ui-muted'>{_esc(copy.get('popover', ''))}</p>"
        f"<p class='ax-ui-muted'>{_esc(copy.get('sources', ''))}</p>"
    )
    if state == "edited":
        body += f"<p>{_esc(copy.get('edited', ''))}</p>"
    return _card("AI marker", body)


def _d9(state: str, copy: dict, meta: dict) -> str:
    if state == "forgotten":
        text = "Removed: invoices go to finance@ first"
    elif state == "paused-task":
        text = "Excluded for this Cleanup run only"
    else:
        text = copy.get("using", copy.get("saving", ""))
    body = f"<p>{_esc(text)}</p><p class='ax-ui-muted'>{_esc(copy.get('panel', ''))}</p>"
    return _card("Memory", body)


def _d10a(state: str, copy: dict, meta: dict) -> str:
    text = copy.get("handoff", "") if state != "waiting" else copy.get("waiting", "")
    body = (
        f"<p>{_esc(text)}</p>"
        "<ul class='ax-ui-trace'><li>Research agent · 21 summaries</li>"
        "<li>Cleanup agent · merging contacts</li><li>Outreach agent · drafting emails</li></ul>"
    )
    return _card("Handoffs", body)


def _d10b(state: str, copy: dict, meta: dict) -> str:
    body = f"<p>{_esc(copy.get('conflict', ''))}</p>"
    if state.startswith("resolved"):
        body += "<p class='ax-ui-success'>Conflict recorded in the revert log.</p>"
    else:
        body += '<div class="ax-ui-row"><button type="button" class="ax-ui-btn">Keep Ana\'s</button><button type="button" class="ax-ui-btn">Keep agent\'s</button></div>'
    return _card("Conflict", body)


def _d11(state: str, copy: dict, meta: dict) -> str:
    body = f"<p>{_esc(copy.get('use', ''))}</p><p class='ax-ui-muted'>{_esc(copy.get('md', ''))}</p>"
    return _card("Design system for agents", body)


def _d13(state: str, copy: dict, meta: dict) -> str:
    key = "before" if state == "before" else "after"
    body = f"<p>{_esc(copy.get(key, ''))}</p>"
    return _card("Agent copy", body)


def _d12(state: str, copy: dict, meta: dict) -> str:
    body = (
        "<table class='ax-ui-table'><thead><tr><th>State</th><th>Who acts</th></tr></thead>"
        "<tbody><tr><td>Needs input</td><td>Person</td></tr>"
        "<tr><td>Working</td><td>Agent</td></tr></tbody></table>"
    )
    return _card("Shared states", body)


def _generic(state: str, copy: dict, meta: dict) -> str:
    text = next(iter(copy.values()), "Agent UI demo")
    return _card("Demo", f"<p>{_esc(text)}</p>")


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
    """Legacy hook: demos are rendered at template time. No post-processing."""
    return []