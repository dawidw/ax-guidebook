"""Kettlewick / Ana Q1 renewal story overrides for demo UI copy (render time only)."""

SCENARIO_COPY: dict[str, dict[str, str]] = {
    "d1": {
        "placeholder": "Prep Q1 renewals: check each account, fix contacts, draft emails.",
        "scope-line": "Research agent may read 24 CRM accounts, contacts, and pricing. Cannot merge duplicates or send email without your approval.",
        "receipt": "Task received. Research agent is building a plan from 24 accounts. Open Tasks.",
        "rejected": "This agent cannot merge contacts. Assign merges to Cleanup agent, or remove that step.",
    },
    "d2": {
        "goal": "I'll check 24 Q1 renewal accounts, fix contact data, and draft renewal emails for Ana to review.",
        "assumption": "I'm assuming accounts under legal hold should be skipped. Change this if any should stay in scope.",
        "touches": "Will read: 24 accounts, pricing sheet. Will change: contacts and drafts in CRM. Will not send email.",
        "superseded": "Skipped 3 accounts under legal hold after Ana's instruction at 11:05.",
    },
    "d2b": {
        "estimate": "Estimated: about 40 CRM lookups for 24 accounts. Stop at 60?",
        "paused": "Paused at your limit of 60 lookups. Continue, or finish with the 21 summaries I have?",
    },
    "d3": {
        "status": "Reading account history (8 of 24)",
        "waiting": "Waiting for Kettlewick CRM. This usually takes a moment.",
        "pause": "Paused after step 5. Nothing changed after your pause.",
        "instruction": "Noted: skip accounts under legal hold. Applies from step 6.",
        "stopped": "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept. Revert them?",
    },
    "d3b": {
        "pause": "Paused after step 5. Nothing changed after your pause.",
        "stopped": "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept. Revert them?",
    },
    "d3c": {
        "needs": "Research agent needs you: legacy plan question on 1 account",
        "quiet": "Research, Cleanup, and Outreach agents working. None need you.",
    },
    "d4": {
        "rung1": "Allow Cleanup agent to merge duplicate contacts on these accounts?",
        "rung2": "Merge 31 duplicate contacts? You can revert each merge later.",
        "rung3": "Send 17 renewal emails now? Sent email cannot be unsent.",
        "rejected": "Okay, I will keep the drafts in the review queue.",
        "record": "Ana Kim approved: merge 31 duplicate contacts · 12:10",
    },
    "d4b": {
        "question": "Which pricing applies to legacy plan accounts in this list? Options: Current sheet · Historical contract · Skip for now. I'll keep summarizing the other accounts.",
    },
    "d5": {
        "flag": "Not sure: legacy plan pricing does not match the sheet for Quarry Bay Foods.",
        "end": "Sent 17 renewal emails. Edited 3 drafts. Skipped 1, kept as draft.",
        "batch": "Approve the 14 remaining unflagged emails? You reviewed 4 flagged ones.",
    },
    "d6": {
        "header": "Cleanup agent · Merge duplicate contacts · started by Ana Kim · Thu 12:10",
        "irreversible": "17 renewal emails sent. Cannot be unsent. Send a correction?",
        "conflict": "Quarry Bay Foods was edited by Ana after this merge. Revert anyway, or skip this record?",
        "after-revert": "Reverted 2 of 31 merges. 29 merges unchanged.",
    },
    "d7": {
        "tool": "Billing sync did not respond on step 4. I retried once. Retry now, or continue without billing fields?",
        "access": "I cannot write to the billing module. Ask an admin to reconnect billing, or continue without it.",
        "partial": "Finished 21 account summaries. Billing fields missing on 3 accounts. Retry sync for those 3?",
        "wrong": "Tell me what is off and I will redo it. Or revert contact changes from this run.",
    },
    "d8": {
        "attribution": "Edited by Cleanup agent, on behalf of Ana Kim · View session",
        "presence": "Research agent is summarizing Quarry Bay Foods",
        "assignee": "Outreach agent · Ready for review",
    },
    "d8b": {
        "popover": "Written by Research agent from CRM notes and last call summary. Check before sending.",
        "sources": "Based on: CRM activity, call notes 4 Dec, pricing sheet",
        "edited": "You edited this sentence. Restore AI version",
    },
    "d9": {
        "saving": "I'll remember that invoices go to finance@ first. Undo",
        "using": "Using your note from 3 Dec: invoices go to finance@ first.",
        "panel": "What Cleanup agent is using for this task",
    },
    "d10a": {
        "handoff": "Research agent finished 21 summaries. Cleanup agent is merging contacts. Outreach agent is drafting emails.",
        "waiting": "Waiting for Cleanup agent to finish merges before Outreach sends.",
    },
    "d10b": {
        "conflict": "Cleanup agent and Ana Kim both changed the contact email for Kasia Nowak. Keep Ana's · Keep agent's · Compare",
    },
    "d11": {
        "use": "Kettlewick for agents: point coding agents to /llms.txt or connect the Kettlewick MCP server.",
        "md": "Pattern docs are Markdown. Agents can verify delegate and approval UI against the same names Ana sees.",
    },
    "d13": {
        "before": "We've got you covered! Processing renewals... Almost there. Something went wrong.",
        "after": "Drafted 18 renewal emails. 3 need your review. Open the review queue?",
    },
}