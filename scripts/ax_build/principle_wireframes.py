"""Kettlewick mini wireframes for principle Without / With panels."""
from __future__ import annotations

from ax_build import kettlewick_ui as kw


def _mini(screen: str, body: str) -> str:
    return kw.mini_frame(screen, body)


def compare_frames(principle_id: str) -> dict[str, str]:
    data: dict[str, tuple[str, str]] = {
        "show-who-acted": (
            _mini(
                "Account",
                kw.card(
                    '<p class="kw-muted">Health summary updated</p>'
                    '<p class="kw-field kw-field-static">Renewal risk moderate.</p>'
                    '<p class="kw-warn">No actor named</p>'
                ),
            ),
            _mini(
                "Account",
                kw.card(
                    f'<p class="kw-row">{kw.AGENT_HEX}<span class="ax-focus-inline">Cleanup agent · Ana Kim</span></p>'
                    '<p class="kw-muted">Health summary <span class="kw-ai-tag">AI</span></p>'
                    '<p class="kw-muted"><span class="kw-link">View session</span></p>'
                ),
            ),
        ),
        "agents-never-pass-as-people": (
            _mini(
                "Inbox",
                kw.card(
                    '<div class="kw-avatar-row">'
                    '<span class="kw-avatar">RA</span><span>Research agent</span></div>'
                    '<p class="kw-muted">Round avatar like a person</p>'
                ),
            ),
            _mini(
                "Inbox",
                kw.card(
                    f'<div class="kw-avatar-row">{kw.AGENT_HEX}<span class="ax-focus-inline">Research agent</span></div>'
                    '<p class="kw-muted">Hex mark · cannot read as human</p>'
                ),
            ),
        ),
        "match-friction-to-risk": (
            _mini(
                "Dialog",
                kw.card(
                    "<p><strong>Delete 31 contacts?</strong></p>"
                    '<div class="kw-row"><button type="button" class="kw-btn kw-btn-secondary">OK</button>'
                    '<button type="button" class="kw-btn kw-btn-secondary">Cancel</button></div>'
                ),
            ),
            _mini(
                "Approval",
                '<p class="kw-ladder-axis">Rung 3</p>'
                '<div class="kw-ladder kw-ladder--mini">'
                '<span class="kw-ladder-step">trace</span>'
                '<span class="kw-ladder-step">preview</span>'
                '<span class="kw-ladder-step kw-ladder-step--focus">typed confirm</span>'
                "</div>",
            ),
        ),
        "never-make-people-babysit": (
            _mini(
                "Notifications",
                '<p class="kw-toast">Step 2 of 5 done</p>'
                '<p class="kw-toast">Step 3 of 5 done</p>'
                '<p class="kw-toast kw-toast--focus">Need you now</p>',
            ),
            _mini(
                "Tasks",
                kw.card(
                    '<p><span class="kw-badge">Working</span> Reading history (8 of 24)</p>'
                    + kw.focus_block("One status line until a person must decide.")
                ),
            ),
        ),
        "show-the-work": (
            _mini(
                "Task row",
                kw.card('<p><span class="kw-badge kw-badge-ok">Done</span> No steps visible</p>'),
            ),
            _mini(
                "Task row",
                kw.card(
                    '<p><span class="kw-badge">Working</span> Reading history (8 of 24)</p>'
                    '<details class="kw-trace-mini" open><summary>Trace</summary>'
                    "<ol><li>List opened</li><li>Reading</li></ol></details>"
                ),
            ),
        ),
        "delegation-is-not-the-end-of-control": (
            _mini(
                "Session",
                kw.card('<p class="kw-muted">Agent running · no pause or stop</p><p class="kw-spinner-dont">···</p>'),
            ),
            _mini(
                "Session",
                kw.card(
                    '<p><span class="kw-badge">Working</span> Merging duplicates</p>'
                    '<div class="kw-steering-bar">'
                    + kw.btn("Pause")
                    + kw.btn("Add instruction", cobalt=True)
                    + kw.btn("Stop")
                    + "</div>"
                ),
            ),
        ),
        "every-action-has-a-way-back": (
            _mini(
                "Sent",
                kw.card('<span class="kw-badge kw-badge-ok">Sent</span> 17 emails · no log'),
            ),
            _mini(
                "Revert log",
                kw.card(
                    "<ul class='kw-log-mini'><li>Merge Kasia · <span class='kw-link'>Revert</span></li>"
                    "<li class='kw-muted'>17 emails sent · cannot revert</li></ul>"
                ),
            ),
        ),
        "one-name-per-state": (
            _mini(
                "Mixed labels",
                kw.card("<p>In progress · Almost done · Working</p><p class='kw-warn'>Three names, one state</p>"),
            ),
            _mini(
                "Shared vocabulary",
                kw.card(
                    kw.focus_block("Needs input")
                    + "<p class='kw-muted'>Same on task card, ping, and trace</p>"
                ),
            ),
        ),
    }
    without, with_ = data.get(
        principle_id,
        (_mini("UI", kw.card('<p class="kw-muted">Without the rule</p>')), _mini("UI", kw.card('<p class="kw-muted">With the rule</p>'))),
    )
    return {"without_html": without, "with_html": with_}