"""Kettlewick mini wireframes for principle Without / With panels."""
from __future__ import annotations

from ax_build import kettlewick_ui as kw


def _mini(screen: str, body: str) -> str:
    return kw.mini_frame(screen, body)


def compare_frames(principle_id: str) -> dict[str, str]:
    data: dict[str, tuple[str, str]] = {
        "show-who-acted": (
            _mini("Account", '<p class="kw-muted">Updated</p><p class="kw-field kw-field-static">Health summary</p>'),
            _mini(
                "Account",
                f'<p class="kw-row">{kw.AGENT_HEX}<span class="ax-focus-inline">Research agent · Ana Kim</span></p>'
                '<p class="kw-muted"><span class="kw-link">View session</span></p>',
            ),
        ),
        "agents-never-pass-as-people": (
            _mini("Thread", '<span class="kw-avatar">RA</span><span class="kw-muted"> round, like people</span>'),
            _mini("Thread", f'{kw.AGENT_HEX}<span class="kw-muted"> hex agent mark</span>'),
        ),
        "match-friction-to-risk": (
            _mini("Dialog", "<p>OK / Cancel on every action</p>"),
            _mini(
                "Ladder",
                '<div class="kw-ladder kw-ladder--mini">'
                '<span class="kw-ladder-step">trace</span>'
                '<span class="kw-ladder-step">scope</span>'
                '<span class="kw-ladder-step kw-ladder-step--focus">typed confirm</span>'
                "</div>",
            ),
        ),
        "never-make-people-babysit": (
            _mini(
                "Inbox",
                '<p class="kw-toast">Step 2 of 5</p><p class="kw-toast">Step 3 of 5</p><p class="kw-toast">Need you</p>',
            ),
            _mini(
                "Tasks",
                '<p class="ax-focus-inline">Working · step 2 of 5</p><p class="kw-muted">One status line, not a stack</p>',
            ),
        ),
        "show-the-work": (
            _mini("Task", '<span class="kw-badge">Done</span>'),
            _mini(
                "Task",
                '<p><span class="kw-badge">Working</span> Reading history (8 of 24)</p>'
                '<details class="kw-trace-mini" open><summary>Trace</summary>'
                "<ol><li>List opened</li><li>Reading</li></ol></details>",
            ),
        ),
        "delegation-is-not-the-end-of-control": (
            _mini("Session", '<p class="kw-muted">Running with no controls</p>'),
            _mini(
                "Session",
                '<div class="kw-row">'
                + kw.btn("Pause")
                + kw.btn("Add instruction", cobalt=True)
                + kw.btn("Stop")
                + "</div>",
            ),
        ),
        "every-action-has-a-way-back": (
            _mini("Sent mail", '<span class="kw-badge kw-badge-ok">Sent</span>'),
            _mini(
                "Revert log",
                '<ul class="kw-log-mini"><li>Merge Kasia · <span class="kw-link">Revert</span></li>'
                '<li class="kw-muted">17 emails · cannot revert</li></ul>',
            ),
        ),
        "one-name-per-state": (
            _mini("States", "<p>In progress · Almost done · Working</p>"),
            _mini(
                "States",
                '<p class="ax-focus-inline">Needs input</p><p class="kw-muted">Same on card, ping, and log</p>',
            ),
        ),
    }
    without, with_ = data.get(
        principle_id,
        (_mini("UI", '<p class="kw-muted">Without the rule</p>'), _mini("UI", '<p class="kw-muted">With the rule</p>')),
    )
    return {"without_html": without, "with_html": with_}