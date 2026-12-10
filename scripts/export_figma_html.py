#!/usr/bin/env python3
"""Export static poster HTML for each Kettlewick demo (dark theme, inlined CSS)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "figma-export"
CSS = (ROOT / "css" / "kettlewick.css").read_text(encoding="utf-8")

BASE_STYLE = """
:root { color-scheme: dark; }
body { margin: 0; padding: 24px; background: #000; font-family: "Host Grotesk", system-ui, sans-serif; }
.kw-stage { --kw-ground: #000000; --kw-surface: #16181c; --kw-hover: #202327; --kw-border: #2f3336;
  --kw-text: #e7e9ea; --kw-muted: #71767b; --kw-person: #1d9bf0; max-width: 960px; margin: 0 auto; }
"""

POSTERS = {
    "d1-delegate": '<div class="kw-stage kw-wide kw-dark"><div class="kw-shell kw-wide"><aside class="kw-side"><div class="kw-wordmark">Kettlewick</div></aside><div class="kw-main"><div class="kw-card"><p class="kw-muted">Task received. Research agent is reading 24 accounts. Follow along in Agents.</p></div></div></motion></div>'.replace("</motion>", "</div>"),
    "d2-plan": '<div class="kw-stage kw-dark"><div class="kw-card"><p><strong>Goal:</strong> I will check 24 accounts, fix contact data, draft renewal emails.</p><ol><li>Read history of 24 accounts</li><li>Write health summary</li></ol></div></div>',
    "d2b-budget": '<div class="kw-stage kw-dark"><div class="kw-card"><p>Paused at your limit of 60 lookups.</p><button class="kw-btn kw-btn-person">Finish with what I have</button></div></motion>'.replace("</motion>", "</div>"),
    "d3-background": '<div class="kw-stage kw-dark"><p>Reading history (3 of 24)</p></motion>'.replace("</motion>", "</div>"),
    "d3b-steering": '<div class="kw-stage kw-dark"><p>Paused after step 5. Nothing changed after your pause.</p></div>',
    "d3c-outside-window": '<div class="kw-stage kw-dark"><p>Research agent needs you: 1 question</p></div>',
    "d4-approval-ladder": '<div class="kw-stage kw-dark"><div class="kw-ladder"><div class="kw-card"><p>Send renewal email to Alder & Finch</p><button class="kw-btn kw-btn-person">Send email</button></div></div></div>',
    "d4b-question": '<div class="kw-stage kw-dark"><p>Which price applies to accounts on the legacy plan?</p></motion>'.replace("</motion>", "</div>"),
    "d5-review-queue": '<div class="kw-stage kw-dark"><p>18 drafted emails. 3 flagged. Progress 2 of 18.</p></motion>'.replace("</motion>", "</div>"),
    "d6-revert-log": '<div class="kw-stage kw-dark"><p>Revert 30 of 31 changes</p></div>',
    "d7-recovery": '<div class="kw-stage kw-dark"><p>Updated 9 of 12 deals. 3 locked by finance.</p></div>',
    "d8-identity": '<div class="kw-stage kw-dark"><p>Edited by Cleanup agent, on behalf of Ana Kim</p></div>',
    "d8b-ai-marker": '<div class="kw-stage kw-dark"><p>Written by Research agent from 3 sources.</p></div>',
    "d9-memory": '<div class="kw-stage kw-dark"><p>What I am using for this task</p></div>',
    "d10a-handoff": '<div class="kw-stage kw-dark"><p>Research agent finished. Cleanup agent is fixing contact data.</p></div>',
    "d10b-conflict": '<div class="kw-stage kw-dark"><p>Keep Tom\'s · Keep agent\'s</p></div>',
    "d11-design-system": '<div class="kw-stage kw-dark"><p>Use with AI: /llms.txt or MCP server</p></div>',
    "d12-state-vocabulary": '<div class="kw-stage kw-dark"><p>Needs input · You act next</p></div>',
    "d13-agent-copy": '<div class="kw-stage kw-dark"><p>Updated 9 of 12 deals. Unlock 3 deals.</p></div>',
}

def page(body: str) -> str:
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<link href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;600;700&display=swap" rel="stylesheet"/>
<style>{BASE_STYLE}{CSS}</style></head><body>{body}</body></html>"""

def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, body in POSTERS.items():
        (OUT / f"{name}.html").write_text(page(body), encoding="utf-8")
    print(f"Wrote {len(POSTERS)} files to {OUT}")

if __name__ == "__main__":
    main()