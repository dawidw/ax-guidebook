"""Shared Kettlewick wireframe HTML for AX demos."""
from __future__ import annotations

import html

AGENT_HEX = (
    '<span class="kw-agent-hex" aria-hidden="true">'
    '<svg viewBox="0 0 16 16" width="14" height="14">'
    '<polygon points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5" fill="none" stroke="currentColor" stroke-width="1.2"/>'
    "</svg></span>"
)


def esc(text: str) -> str:
    return html.escape(text or "")


def see_line(text: str) -> str:
    if not text:
        return ""
    return (
        f'<p class="ax-demo-see"><span class="ax-demo-see-label">What you\'re seeing:</span> {esc(text)}</p>'
    )


def chrome_head(active_nav: str = "Agents", screen: str = "Agent session") -> str:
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
        f'<div class="kw-topbar-left"><h3 class="kw-screen-title">{esc(screen)}</h3>'
        '<p class="kw-topbar-sub">Thu 10 Dec · Ana Kim</p></div>'
        f'<div class="kw-topbar-actions">{AGENT_HEX}<span class="kw-muted">Sessions</span></div>'
        "</header>"
        '<div class="kw-main-body">'
    )


def chrome_foot() -> str:
    return "</div></div></div></div></div>"


def wrap_article(demo_id: str, default_state: str, inner: str) -> str:
    return (
        f'<article class="ax-demo kw-demo" data-ax-demo="{esc(demo_id)}" '
        f'data-default-state="{esc(default_state)}">{inner}</article>'
    )


def state_tabs(demo_id: str, states: list[dict], default: str) -> str:
    if len(states) <= 1:
        return ""
    tabs = []
    for st in states:
        sid = st["id"]
        active = " is-active" if sid == default else ""
        tabs.append(
            f'<button type="button" class="ax-demo-tab{active}" data-demo-tab="{esc(demo_id)}" '
            f'data-state="{esc(sid)}" role="tab" aria-selected="{"true" if sid == default else "false"}">'
            f'{esc(st.get("label", sid))}</button>'
        )
    return f'<div class="ax-demo-tabs" role="tablist">{"".join(tabs)}</div>'


def panel(demo_id: str, state: str, body: str, hidden: bool) -> str:
    h = " hidden" if hidden else ""
    return (
        f'<div class="ax-demo-panel" data-demo-panel="{esc(demo_id)}" data-state="{esc(state)}"'
        f' role="tabpanel"{h}>'
        f"{body}</div>"
    )


def card(body: str) -> str:
    return f'<div class="kw-card kw-ui-panel">{body}</div>'


def focus_block(text: str) -> str:
    return f'<p class="ax-focus">{esc(text)}</p>'


def chip(label: str) -> str:
    return f'<span class="kw-chip">{esc(label)}</span>'


def btn(label: str, *, cobalt: bool = False, person: bool = False) -> str:
    cls = "kw-btn"
    if cobalt:
        cls += " kw-btn-cobalt"
    elif person:
        cls += " kw-btn-person"
    else:
        cls += " kw-btn-secondary"
    return f'<button type="button" class="{cls}">{esc(label)}</button>'


def mini_frame(screen: str, body: str) -> str:
    """Compact Kettlewick window for principle comparisons."""
    head = chrome_head(screen=screen, active_nav="Pipeline").replace(
        '<div class="kw-main-body">',
        '<div class="kw-main-body kw-main-body--mini">',
        1,
    )
    return f'<div class="ax-principle-wireframe">{head}{body}{chrome_foot()}</div>'