# The AX Guidebook

This guide is about agentic experience, AX: the part of the product where an AI agent plans, acts, waits for you, and hands work back.

By Dawid Woźniak, Product Designer, AI design. [dawidw.pl](https://dawidw.pl) · [@dawidwu on X](https://x.com/dawidwu)

---

## Hero

**Option A (kept from the research version)**

> Most design systems made their docs readable for agents. Fewer designed the agent's own experience.

Subhead: 5 of the 17 systems I checked go deep on agent patterns like approvals and session states. 12 give coding agents access to docs through MCP, llms.txt, or Markdown pages. This guide is about the other side: what the person working with the agent sees.

**Option B (guide first, proposed)**

> Your agent can act. Can your interface keep up?

Subhead: A practical guide to designing agentic experience: delegating, planning, waiting, approving, reviewing, undoing. Patterns, states, copy and a pre-ship checklist, written by a designer for designers.

**Option C (guide first, shorter)**

> Design the agent's side of the work.

Subhead: Chat was the easy part. This guide covers what happens after someone hands an agent a task.

Primary CTA: "Start with the principles". Secondary link: "Jump to the checklist".

---

## How to read this guide

The guide follows the order people actually work in: hand off a task, read the plan, let it run while you do something else, answer when it stops, review what comes back, and sometimes undo what it did. Each pattern chapter uses the same shape: when to use it, anatomy, states, example copy, do and don't, and a note on the illustration.

Most patterns here already appear in at least one public design system, with links. A few are **Proposal** patterns for gaps I could not find covered. Treat those as starting points to test, not finished rules.

---

## 1. What AX is

AX, agentic experience, is the experience of working with an AI that does things, not only says things. It plans, calls tools, works in the background, asks for permission and hands work back to a person.

That is a working definition, not an industry standard. It is useful because it draws a line most interfaces still blur: the line between an assistant that answers and an agent that acts.

### How AX differs from regular UX

Regular UX assumes the person is driving. Every change on screen follows something the person just did. AX breaks that assumption in four ways.

**1. Time stretches.** A click used to produce a result in a moment. A delegated task can take minutes or hours, and the person leaves. The interface has to work when nobody is looking, and catch the person up when they return.

**2. Authorship splits.** Something changed in your document, your repo or your calendar. Who did it, on whose behalf, and why? In regular UX the answer is "you". In AX it can be an agent you started yesterday, or one somebody else started.

**3. Control moves from steering to supervising.** People do not operate an agent click by click. They set the goal, check the plan, approve the risky parts and review the result. Your interface needs places for those four moments, not a better form.

**4. Errors become ambiguous.** A button either works or it does not. An agent can succeed at the wrong thing, fail halfway, or finish with side effects nobody asked for. Designing recovery is part of the job, not an edge case.

### What AX is not

AX is not a chat window. Chat is one surface an agent can use, and often a good one for starting work. But most of an agent's life happens elsewhere: in a status on a task, a comment on a pull request, a notification, a review screen, a log. If your AX design ends at the prompt box, you have designed the first ten seconds.

AX is also not "AI everywhere". An agent that acts on someone's behalf earns its place when the work is repetitive, multi step, or slow enough that a person would rather check it than do it. Plenty of features are better with no agent at all, and a good AX practice includes saying so.

### The opinion behind this guide

People do not need agents to feel magical. They need agents to be legible: what is it doing, what will it touch, what does it need from me, and how do I take it back. Every pattern in this guide serves one of those four questions.

---

## 2. Principles

Eight rules for designing with and for agents. Each one is short enough to quote in a review and specific enough that a team can disagree with it on purpose.

### 2.1 Show who acted, every time

**Rule:** Every change an agent makes carries its name, the person it acted for, and a way back to the session.

**Why it matters:** Once agents and people edit the same objects, "who did this?" is the first question in every review, audit, and bug report. If the answer is a service account or silence, trust erodes quietly.

**Example:** In a commit list, show "Docs agent, on behalf of Ana Kim · View session" instead of "bot updated README". GitLab's Agent presence pattern uses exactly this order: the agent first, then "on behalf of" or "triggered by", then a Session link ([GitLab Pajamas, Agent presence](https://design.gitlab.com/patterns/agent-presence)).

### 2.2 Agents never pass as people

**Rule:** Give agents a visual identity that cannot be confused with a person's.

**Why it matters:** When an avatar stack mixes people and agents, people need to tell at a glance who can be asked a question and who will just keep working. Confusing the two also makes accountability vague.

**Example:** Atlassian reserves a hexagon avatar for agents and keeps circles for people, and applies the same hexagon to agents working through CLI and MCP ([Atlassian, AMP](https://atlassian.design/amp)). Primer uses the Copilot icon for agents and a regular Avatar for people ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).

### 2.3 Match friction to risk

**Rule:** The harder an action is to undo, the more deliberately the agent should ask.

**Why it matters:** Asking for everything trains people to click "Approve" without reading. Asking for nothing means the first serious mistake is also the last time anyone trusts the agent.

**Example:** Reading files: no prompt, just a line in the trace. Sending one email: an approval card with the draft visible. Deleting a branch: an approval card plus a typed confirmation. Cloudscape describes this kind of ladder: a scope choice for routine tool calls, explicit approve or reject for a consequential action, extra confirmation for irreversible ones ([Cloudscape, User authorized actions](https://cloudscape.design/gen-ai/patterns/user-authorized-actions/index.html.md)).

### 2.4 Never make people babysit

**Rule:** Interrupt only when a person has to decide something. Everything else goes to a place they can check when they want.

**Why it matters:** An agent that pings you after every step is a worse version of doing the work yourself. Atlassian calls this keeping the flow state ([Atlassian, AI Interaction Guidelines](https://atlassian.design/rovo-ui/ai-interaction-guidelines)). GitLab says to notify only when someone must act, and to update one comment instead of adding a new one per step ([GitLab Pajamas, Agents and Flows](https://design.gitlab.com/patterns/duo-agents-and-flows/)).

**Example:** A background run updates one status line on the task card while it works. The only notification is "Needs your input: 1 question about the refund policy".

### 2.5 Show the work, at the right depth

**Rule:** Every agent run leaves a readable trail: a one line summary first, the steps on demand, raw detail behind that.

**Why it matters:** People check agent work in two moments: while it runs ("is it on track?") and after it finishes ("can I trust this?"). Both need evidence, neither needs a wall of logs. Atlassian calls this popping the hood: show work that can be checked during and after ([Atlassian, AI Interaction Guidelines](https://atlassian.design/rovo-ui/ai-interaction-guidelines)).

**Example:** "Updated 4 files, ran tests, 1 failing" collapsed by default. Expand to see each step. Expand a step to see the tool input and output.

### 2.6 Delegation is not the end of control

**Rule:** After handing over a task, people can still pause, redirect, edit or cancel it, without starting over.

**Why it matters:** Plans go stale. A person remembers a constraint ten minutes after delegating. If the only option is "cancel and start again", people stop delegating anything that matters. Primer's Delegate pattern lets people stop, edit and resume the agent after delegation ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).

**Example:** A running task shows "Pause", "Add instruction" and "Stop". "Add instruction" opens a short field: "Also skip archived customers". The agent confirms: "Got it. Skipping archived customers from step 3 on."

### 2.7 Every action has a way back, or says it does not

**Rule:** Pair every agent change with a revert, and say plainly when something cannot be reverted, before it happens.

**Why it matters:** Undo is what makes delegation feel safe. And the worst undo is the one that silently does not work, for example a "Revert" button on an email that was already sent.

**Example:** "Revert this run" restores 3 edited records. Next to the sent email: "Sent emails cannot be unsent. You can send a correction." Carbon's AI label pattern includes a revert to bring back the AI version after a person overrides it ([Carbon for AI](https://www.carbondesignsystem.com/building-blocks/foundations/carbon-for-ai)). Apple's guidance says not to automate destructive or hard to reverse actions ([Apple HIG, Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai)).

### 2.8 One name per state, everywhere

**Rule:** Define your agent states once and use the same words on every surface: the task card, the notification, the log, the API.

**Why it matters:** If the sidebar says "Paused", the email says "Blocked" and the card says "Waiting", people cannot tell whether those are three problems or one. GitLab uses one set across surfaces: Running, Needs input, Completed, Failed, Canceled ([GitLab Pajamas, Agents and Flows](https://design.gitlab.com/patterns/duo-agents-and-flows/)).

**Example:** See the state vocabulary in chapter 4.

---

## 3. Patterns along the flow

The chapters follow one task from start to finish. On the site, Ana Kim's Q1 renewal prep in Kettlewick is that thread; here the ideas are general, but the order is the same:

1. Delegating a task
2. Plan and scope (including cost and budget)
3. Background work and progress (session states, traces, steering, agents outside the app window)
4. Asking for approval: the approval ladder (including questions)
5. Handing off the result: the review queue
6. Undo and the revert log
7. Errors and recovery

Then four chapters that run through the whole flow:

8. Identity, presence and explainability
9. Memory and context
10. Many agents: handoffs and conflicts
11. Your design system, read by agents

Each pattern notes where you can see it in public design systems. **Proposal** means I could not find it described in the systems I checked.

### 3.1 Delegating a task

Thursday, 10:40. Ana Kim has twenty-four Q1 renewal accounts selected in Kettlewick at Fernlight Software. She could spend the day on each record by hand, or she can brief the Research agent: the goal, the account list and pricing sheet, and how far it may go in the CRM.

Most products treat this as "type a prompt". It works better as **briefing a colleague**: what you need, what to work from, and how far the other person may go. A lot of her week rides on this handoff. Every later chapter is another moment on the same task.

If delegation is only an empty chat box, Ana will type "prep renewals" and hope the agent guesses the right accounts. Nothing may say what it is allowed to change, nothing confirms it took the task, and if she closes the tab there is no obvious place to come back. Worse, some products move her to another screen mid sentence, or let her switch agents without a clear break, and the context she thought she attached can stay behind until the wrong work returns.

**When to use:** Any time someone starts work the agent will carry on over more than one step, or out of sight. Not for a single answer they read right away.

**Anatomy**

- **Task field.** Where the goal is written. Plain language, with room for examples.
- **Context chips.** The files, records, pages or people the agent should use. Keep them visible and easy to remove, so nobody has to assume the agent already knows about them.
- **Agent picker.** Which agent takes the task, shown with its identity mark. Only needed when there is more than one.
- **Scope summary.** One line on what the agent will be allowed to touch. "Can edit: docs folder. Can't: merge, publish."
- **Receipt.** Immediate confirmation that the task was received, with a link to where it now lives.

**States**

- Draft: written but not sent yet.
- Received: the agent has the task and is building a plan or already starting.
- Rejected: the agent cannot take this task; it says why and what to change.

**Example copy**

- Placeholder: "Describe the task. Add files or links the agent should use."
- Scope line: "This agent can edit files in /docs. It can't merge or publish."
- Receipt: "Task received. Docs agent is reading 6 files. Follow along in Tasks."
- Rejected: "This agent can't send email. Pick an agent with email access, or remove that step."

**Do**

- Confirm receipt as soon as the task is sent, even if the work starts later. Primer's Delegate pattern begins by confirming the handoff ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).
- Show where the task went, so people can leave and still find it later.
- Let people attach context themselves, instead of leaving them to hope the agent finds the right material.

**Don't**

- Move people to another screen without telling them. SAP's AI handoff guidance says the move from embedded AI to the Joule panel should carry the context along and should not pull people into Joule without warning ([SAP Fiori, AI handoff](https://www.sap.com/design-system/fiori-design-ios/v26-1/in-app-ai-design/ai-handoff)).
- Let people switch agents in the middle of a conversation without a clear break. GitLab Duo Chat sets the agent when the conversation starts ([GitLab Pajamas, Duo Chat](https://design.gitlab.com/patterns/duo-chat)).

**Illustration:** "mentorship" (handing over a brief), or a new "delegation" piece: a task card sliding from a person's desk into an agent's tray.

**Seen in:** Primer Delegate, SAP AI handoff, GitLab Duo Chat.

---

### 3.2 Plan and scope

A minute later the Research agent comes back with a plan. Ana gets a restated goal, a short list of steps, what will be read or changed, and at least one assumption she can fix now instead of after the wrong work is done.

Before an agent acts, it should say what it intends to do. A good plan turns a vague request into something a person can correct in five seconds, not five minutes later.

**When to use:** Multi step tasks, work that touches shared or external things, and anything where a wrong first step is expensive. Skip it for quick, read only work.

**Anatomy**

- **Goal restatement.** One sentence: what the agent understood.
- **Steps.** A short numbered list. Each step names its action and its target.
- **Touches list.** What will be read, what will be changed, what will be sent outside.
- **Assumptions.** The guesses the agent made, phrased so they can be corrected.
- **Plan actions.** "Start", "Edit plan", "Cancel".
- **Estimate (optional).** Time, cost or usage, only when the agent can actually estimate it.

**States**

- Proposed: waiting for the person.
- Edited: the person changed steps; the agent confirms the new version.
- Approved: work starts; the plan becomes the backbone of the progress view.
- Superseded: the agent changed course during the run; the old plan stays visible, struck through, with the reason.

**Example copy**

- Goal: "I'll update pricing on 12 product pages to match the new sheet."
- Assumption: "I'm assuming prices in the sheet include VAT. Change this if they don't."
- Touches: "Will change: 12 pages. Will not publish. Nothing leaves your workspace."
- Superseded step: "Skipped step 4. Two pages were archived, so I left them unchanged."

**Do**

- Write steps as verbs plus objects. "Update 12 product pages", not "Processing".
- Surface assumptions as editable lines, not buried in a paragraph.
- Keep the approved plan as the frame for progress, so people see where the agent is.

**Don't**

- Show a plan the agent will not follow. If the run diverges, say so on the plan.
- Ask for approval of a plan that only lists harmless reads.

**Seen in:** shadcn AI Elements includes Plan, Task and Queue patterns ([shadcn/ui, AI Elements](https://ui.shadcn.com/docs/ai-elements)). Cloudscape describes Progressive steps ([Cloudscape, Progressive steps](https://cloudscape.design/gen-ai/patterns/progressive-steps/index.html.md)). Agents & Humans lists a plan-preview component ([Agents & Humans](https://agentsandhumans.ai/patterns)).

#### Sub pattern: cost and budget (Proposal)

Agents spend money, tokens, API quota, or someone's attention. People should see the likely bill before work starts, and be able to cap it.

- **Anatomy:** estimate on the plan, budget field ("Stop at"), running meter during the run, final cost in the summary.
- **States:** Within budget, Near limit, Paused at limit.
- **Example copy:** "Estimated: about 40 searches. Stop if it goes over 60?" · "Paused at your limit of 60 searches. Continue, or finish with what I have?"
- **Do:** pause at the limit and ask, instead of failing silently or overspending.
- **Don't:** reveal cost only after the run.
- **Context:** Shape of AI lists Cost estimates as a pattern ([Shape of AI, Governors](https://www.shapeof.ai/pattern-types/governors)). I did not find a cost pattern in the 17 large design systems I checked.

**Illustration:** "strategy" or "process" for the plan; a new "budget" piece with a meter for cost.

---

### 3.3 Background work and progress

By 10:45 Ana is working in another tab. The renewal prep keeps running without her. This is where most of an agent's life happens, and where many products still offer only a spinner.

The person is not watching. The interface still owes them one honest status line, a place to steer if they need to, and a link that brings them back from a notification or task list.

**When to use:** Any task that runs longer than someone would stare at a screen, or runs while they do something else.

**Anatomy**

- **Status line.** One sentence, present tense, on the object being worked on: "Updating page 7 of 12".
- **State badge.** One of the shared states from chapter 4.
- **Trace.** The steps so far, collapsed. Reasoning, tool calls and sources share one shape.
- **Steering controls.** Pause, Add instruction, Stop.
- **Return point.** A link that brings the person back to exactly this view from anywhere: a notification, a task list, a comment.

**States:** Queued, Working, Needs input, Paused, Completed, Failed, Stopped. Definitions in chapter 4.

**Example copy**

- Status: "Reading the support macros (3 of 9)"
- Waiting on a tool: "Waiting for the CRM. This usually takes a moment."
- Steering confirmation: "Paused after step 5. Nothing was changed after your pause."
- Added instruction: "Noted: skip archived customers. Applies from step 6."
- Stopped: "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept. Revert them?"

**Do**

- Use a persistent status, not a spinner. Primer's Delegate pattern asks for a persistent status indicator and progress in the context of the task ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).
- Describe what is happening, not that something is happening. Fluent's guidance is to say what the AI is doing during waits, like "Gathering sources" ([Fluent 2, Responsible AI](https://fluent2.microsoft.design/responsible-AI)).
- Update one status in place instead of adding a new message per step ([GitLab Pajamas, Agents and Flows](https://design.gitlab.com/patterns/duo-agents-and-flows/)).
- Announce state changes to assistive tech. Primer's Copilot accessibility practices cover live regions for state changes ([Primer, Copilot accessibility practices](https://primer.style/accessibility/patterns/copilot-accessibility-practices/)).

**Don't**

- Show every token of reasoning inline by default.
- Make "Stop" destroy the work done so far without asking.
- Use progress bars with a percentage the agent cannot actually know.

**Seen in:** GitLab Agents and Flows (session states), shadcn Trace ([shadcn/ui changelog](https://ui.shadcn.com/docs/changelog)), Ant Design X ThoughtChain with node states loading, success, error and abort ([Ant Design X, ThoughtChain](https://x.ant.design/components/thought-chain/)), Cloudscape Timeline overview ([Cloudscape](https://cloudscape.design/gen-ai/patterns/timeline-overview/index.html.md)), Fluent Wait UX ([Fluent 2, Wait UX](https://fluent2.microsoft.design/wait-ux/)).

#### Sub pattern: agents outside the app window (Proposal)

Agents keep working after someone closes the tab. Then the interface lives in the operating system: menu bar, system notifications, lock screen, watch.

- **Anatomy:** a quiet presence indicator (one mark for all agents), a single attention state that only lights up for an agent that needs the person, a summary on click, and a deep link back to the exact task.
- **States:** All quiet, One needs you, Several need you.
- **Example copy:** "Docs agent needs you: 1 question" · "3 agents working. None need you."
- **Do:** show only the agent that needs a person; keep the rest quiet. Bring people back to exactly where the agent stopped.
- **Don't:** make people open every agent to check whether something is wrong.
- **Context:** I did not find this pattern in the systems I checked. Atlassian describes syncing sessions from CLI, terminal and IDE into places like Jira boards ([Atlassian, AMP](https://atlassian.design/amp)), which is close but stays inside the product. Agents & Humans lists Background Execution as planned ([Agents & Humans, components](https://agentsandhumans.ai/components)).

**Illustration:** "agentic" for the working agent; "end-to-end" for the trace; a new piece showing a desk with a small status light for agents outside the window.

---

### 3.4 Asking for approval: the approval ladder

Around 12:10 the agent stops for something that matters. It might want to merge duplicate contacts, send mail, or change data that is hard to take back. This chapter is the heart of AX, because it is where autonomy and control meet.

**When to use:** Before any action that changes something outside a draft: sending, publishing, paying, deleting, merging, changing permissions, contacting a person.

**The ladder.** Pick a rung by asking two questions: how bad is it if this is wrong, and how hard is it to undo?

1. **Rung 0, just do it.** Reads and drafts. Logged in the trace, no prompt.
2. **Rung 1, scoped trust.** Routine tool calls. Ask once, and let the person choose the scope: this time, this task, or always for this tool.
3. **Rung 2, explicit approval.** One consequential action. Show exactly what will happen, with Approve, Edit and Reject.
4. **Rung 3, deliberate confirmation.** Irreversible or high impact. Approval plus a second, deliberate step: typing a name, a hold to confirm, or a second person.

Cloudscape describes these levels of friction for agent actions, including trust that can be granted for a single call, a conversation, or all conversations, and keeps the outcome in the transcript ([Cloudscape, User authorized actions](https://cloudscape.design/gen-ai/patterns/user-authorized-actions/index.html.md)). GitLab ties the level of automation to risk, meaning the likelihood of error together with its impact ([GitLab Pajamas, AI-human interaction](https://design.gitlab.com/patterns/ai-human-interaction)).

**Anatomy of an approval card**

- **Action line.** Verb, object, destination. "Send email to 214 customers."
- **Preview.** The actual thing: the email, the diff, the payment. Not a description of it.
- **Why.** One line on why the agent wants to do this, tied to the task.
- **Reversibility note.** "Can be undone for 30 days" or "Can't be undone". Only state a window your system actually provides.
- **Decision.** Approve, Edit, Reject. Optional scope choice on rung 1.
- **Record.** After the decision, the card collapses into a line in the trace: who decided, when, what.

**States:** Pending, Approved, Edited and approved, Rejected, Expired (the agent moved on or the context changed).

**Example copy**

- Rung 1: "Allow Docs agent to search your Drive?" Options: "Just this time" · "For this task" · "Always"
- Rung 2: "Send this email to 214 customers? It goes out immediately. Sent email can't be unsent."
- Rung 3: "Delete the staging database. This can't be undone. Type staging-db to confirm."
- Rejected, agent reply: "Okay, I won't send it. I'll keep the draft in Outbox."
- Record line: "Ana Kim approved: sent email to 214 customers · 14:02"

**Asking questions (in-flow input).** Sometimes the agent does not need permission, it needs information. Ask a specific question, offer options when you can, explain why you are asking, and keep working on everything that does not depend on the answer. Cloudscape describes in-flow user input for when the agent genuinely needs data ([Cloudscape, In-flow user input](https://cloudscape.design/gen-ai/patterns/in-flow-user-input/index.html.md)), and shadcn ships a Questionnaire for clarifying questions before the agent continues ([shadcn/ui changelog](https://ui.shadcn.com/docs/changelog)).

- Example: "Which refund policy applies to orders before March? Options: Old policy · New policy · Ask me per order. I'll keep drafting the replies that don't depend on this."

**Do**

- Show the real artifact in the approval, so people approve content, not a summary.
- Keep approvals in the record after the decision.
- Group many similar approvals into one review (see 3.5) instead of a stream of dialogs.

**Don't**

- Ask the same way for every action.
- Ask again for a tool the person already trusted for this task.
- Put "Approve" as the only prominent button with nothing to read above it.
- Auto-merge or auto-publish without a review gate. Primer names this as an antipattern ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).

**Illustration:** "audits" for the approval card; a new "gate" piece: two posts with a card waiting in front of them.

**Seen in:** Cloudscape User authorized actions, GitLab flows with checkpoints, Apple HIG (ask before a significant action on someone's behalf, [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/generative-ai)), shadcn Confirmation ([shadcn/ui, AI Elements](https://ui.shadcn.com/docs/ai-elements)).

---

### 3.5 Handing off the result: the review queue

The agent finishes, or finishes a batch. Now Ana has to look at what came back: drafted renewal emails, flagged exceptions, edits she did not watch happen. When the output is one thing, a single review screen is enough. When it is many things, she needs a queue.

**When to use:** Any run that produces several items for a person to accept: replies, edits, records, pull requests, posts.

**Anatomy**

- **Summary header.** What came back: "18 drafted replies. 3 flagged for your attention."
- **Queue.** Items one at a time, with the item, its source and the agent's note.
- **Item actions.** Approve, Edit, Skip. Keyboard shortcuts for each.
- **Progress.** "7 of 18 reviewed".
- **Flags.** Items the agent is unsure about, shown first, with the reason.
- **Batch actions.** "Approve remaining 9 unflagged", only after the person has seen some.
- **End summary.** What was approved, edited, skipped, and what happens next.

**States per item:** Waiting, Approved, Edited, Skipped, Flagged.

**Example copy**

- Flag: "Not sure: the customer mentions a refund over the limit."
- End summary: "Sent 14 replies. Edited 3. Skipped 1, kept as draft in Inbox."
- Batch confirm: "Approve the 9 remaining unflagged replies? You've reviewed 9 so far."

**Do**

- Put uncertain items first.
- Make editing an item as fast as approving it.
- End with a summary that says what will happen and what did not.

**Don't**

- Open one modal per item with no overview.
- Offer "Approve all" before anything has been seen.
- Hide items the agent decided to skip.

**Illustration:** "product" or "prototyping"; a new piece: a tray with a stack of cards and one lifted for review.

**Seen in:** Satin's Review queue component ([Satin, Review queue](https://uisatin.dev/ai-patterns/review-queue)). Cloudscape paginates bulk tool approvals ([Cloudscape, User authorized actions](https://cloudscape.design/gen-ai/patterns/user-authorized-actions/index.html.md)). I did not find a review queue in the large design systems I checked, so treat the anatomy above as partly a proposal.

---

### 3.6 Undo and the revert log

Delegation only feels safe when you can take it back. The revert log is the receipt: what the agent changed, run by run, with a way to undo each change or the whole run. On Friday morning Ana may need that list, not a guess.

**When to use:** Any agent that edits, creates or deletes things a person cares about.

**Anatomy**

- **Run header.** Which agent, which task, who started it, when.
- **Change list.** Every change as a line: object, what changed, before and after on demand.
- **Revert per change.** For changes that can be reverted.
- **Revert run.** Undo everything in this run that can be undone.
- **Irreversible marker.** Changes that cannot be reverted, said plainly, with what the person can do instead.
- **Conflict note.** When something changed after the agent, so reverting would overwrite a person's work.

**States per change:** Applied, Reverted, Can't revert, Conflict.

**Example copy**

- Run header: "Pricing agent · Update 12 pages · started by Ana Kim · Today 14:02"
- Irreversible: "Notification email sent. Can't be unsent. Send a correction?"
- Conflict: "Page 7 was edited by Tom after this run. Reverting would remove his changes. Revert anyway, or skip page 7?"
- After revert: "Reverted 11 of 12 changes. 1 skipped because of a newer edit."

**Do**

- Say what cannot be undone before the action (see the approval ladder) and again in the log.
- Treat reverting as its own logged action, with who did it.
- Check for newer edits before reverting.

**Don't**

- Show a revert button that cannot actually restore the previous state.
- Hide side effects outside the product, like emails or webhooks, from the log.

**Illustration:** "process" with a rewind arrow, or a new piece: a stack of transparent sheets, the top one peeled back.

**Seen in:** Satin's Agent action log ([Satin, Agent undo log](https://uisatin.dev/ai-patterns/agent-undo-log)), Primer mentions reverting to a previous state after delegation ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)), Carbon's revert to the AI version ([Carbon for AI](https://www.carbondesignsystem.com/building-blocks/foundations/carbon-for-ai)).

---

### 3.7 Errors and recovery

Agents fail in more interesting ways than buttons. They fail halfway, succeed at the wrong thing, time out on a tool, hit a missing permission, or misread an ambiguous request. When billing sync fails at 12:40, Ana needs to know which step broke, what was kept, and what she can do next.

Good recovery keeps completed work in place and offers a clear next move.

**When to use:** Always. Design the failure states of every pattern above, not only the happy path.

**Types of failure, and what to show**

- **Tool failure.** A tool or service did not respond. Show which step, whether the agent retried, and a Retry action.
- **Missing access.** The agent lacks a permission. Say which one and who can grant it.
- **Partial completion.** Some steps worked. Keep them, list them, offer to continue or revert.
- **Wrong result.** The run finished, but the person says it is wrong. Offer "Tell the agent what's wrong" and a revert of the run.
- **Out of scope.** The agent hit something it is not allowed to do. Stop, say so, suggest who or what can.

**Anatomy:** error line (what failed, in plain words), step reference, what is kept, next actions (Retry, Continue without, Revert, Hand to a person), and the manual path.

**Example copy**

- Tool failure: "The CRM didn't respond on step 4. I retried once. Retry now, or continue without CRM data?"
- Missing access: "I can't edit the Billing page. You or an admin can give the Docs agent edit access."
- Partial: "Updated 9 of 12 pages. 3 failed because they're locked. Unlock them and continue?"
- Wrong result: "Tell me what's off and I'll redo it. Or revert all 12 changes."

**Do**

- Keep completed work unless the person chooses to revert it.
- Always offer a manual way to finish. Twilio Paste calls this an escape hatch for when AI fails ([Twilio Paste, AI experiences](https://paste-dsys.com/experiences/artificial-intelligence/)).
- Use the same Failed state name everywhere, with the reason one click away.

**Don't**

- Say "Something went wrong" with no step and no next move.
- Retry silently forever.
- Blame the person for an ambiguous request. Ask the question instead.

**Illustration:** "workshop" (tools on a bench), or a new piece: a track with one broken segment and a detour.

**Seen in:** GitLab's Failed and Canceled states ([GitLab Pajamas, Agents and Flows](https://design.gitlab.com/patterns/duo-agents-and-flows/)), Intuit Content Design covers errors, escalation to a person and fallback in its AI patterns ([Intuit Content Design](https://contentdesign.intuit.com/ai/ux-patterns/)).

---

### 3.8 Identity, presence and explainability

These patterns run through every step: who is this agent, where is it working right now, and why did it do that. At 14:20 a health summary might carry an AI marker; at other times it is the hexagon on an assignee or the line on a commit.

#### Agent identity and presence

**When to use:** Anywhere an agent's work shows up next to people's work: avatars, comments, commits, edits, assignees, activity feeds.

**Anatomy**

- **Agent mark.** A shape or icon used only for agents, never for people.
- **Attribution line.** Agent name, the person it acted for, and a session link, always in that order.
- **Live presence.** While the agent works in a shared space, show where: a cursor, an insertion point, a highlight on the row it is editing.
- **Assignee slot.** An agent working on a task can be its assignee, with its state visible.

**States:** Working here, Idle, Waiting for someone, Finished.

**Example copy**

- Attribution: "Edited by Docs agent, on behalf of Ana Kim · View session"
- Presence tooltip: "Docs agent is editing this section"
- Assignee: "Docs agent · Needs input"

**Do**

- Keep the attribution order the same on every surface. GitLab specifies author first, then "on behalf of" or "triggered by", then the Session link, with attribution coming from the session rather than a service account ([GitLab Pajamas, Agent presence](https://design.gitlab.com/patterns/agent-presence)).
- Use one agent shape across the product, including agents running through CLI or MCP ([Atlassian, AMP](https://atlassian.design/amp)).
- When a person and an agent are both on one object, show the hierarchy. Primer nests the agent under the person who delegated ([Primer, Delegate](https://primer.style/product/scenario-patterns/delegate/)).

**Don't**

- Give agents human names and faces that read as colleagues.
- Hide who started the agent.

**A real disagreement worth knowing.** Atlassian writes "Agents aren't replacing people; they're joining teams." ([Atlassian, AMP](https://atlassian.design/amp)). Fluent says "Avoid referring to agents as human-like or team members." ([Fluent 2, Responsible AI](https://fluent2.microsoft.design/responsible-AI)). Both agree agents should be clearly marked as agents. They differ on whether to frame them as teammates. My view: frame the work as shared, frame the agent as a tool with a name, and let the identity mark do the honest part.

#### AI presence and explainability

**When to use:** On any content or value the AI produced or changed, especially where a person might later rely on it.

**Anatomy:** a consistent AI marker, a short explanation on click (what produced this, from which sources), sources or citations where relevant, and a way to revert to the non AI version.

**Example copy**

- Marker popover: "Written by Docs agent from 3 sources. Check before publishing."
- Source line: "Based on: Pricing sheet (Dec 2026), Support macro #12"
- After a person edits: "You edited this. Restore AI version"

**Do**

- Use one marker, and use it only for real AI output. Carbon warns against using AI styling as decoration, and its AI label returns to regular styling when a person overrides the content, with a revert to restore the AI version ([Carbon for AI](https://www.carbondesignsystem.com/building-blocks/foundations/carbon-for-ai)).
- Put the short explanation first and more detail on request.
- Add a verification nudge where it matters. GitLab pairs "Generated by AI" with "Verify before use" ([GitLab Pajamas, AI-human interaction](https://design.gitlab.com/patterns/ai-human-interaction)).

**Don't**

- Sprinkle sparkles on every AI adjacent button.
- Explain with a paragraph of reasoning when a list of sources would do.

**Illustration:** "design-systems" for the consistent mark; a new piece: a document with a small hexagon stamp and a pull out note.

---

### 3.9 Memory and context

Agents carry context: what they were told, what they read, what they remember from last time. If Ana cannot see or edit that, the agent's next move feels arbitrary.

**When to use:** Any agent that remembers across sessions, or uses context the person did not attach in this task.

**Anatomy**

- **Context panel.** What the agent is using for this task: attached items, items it found, standing instructions.
- **Memory list.** What it remembers across tasks, in plain sentences, each removable.
- **Source of memory.** When and from where each memory came.
- **Memory moment.** A visible line when the agent saves something new.

**States per memory:** Active, Paused for this task, Forgotten.

**Example copy**

- Saving: "I'll remember that invoices go to finance@ first. Undo"
- Using: "Using your note from 3 Dec: invoices go to finance@ first."
- Panel header: "What I'm using for this task"

**Do**

- Say when something is remembered, at the moment it happens, with an undo.
- Show context in human sentences, not as raw data.
- Let people exclude a memory for one task without deleting it.

**Don't**

- Use remembered information silently in a way that surprises the person.
- Bury memory controls in settings only.

**Status:** Proposal. Shape of AI lists Memory among its governor patterns ([Shape of AI, Governors](https://www.shapeof.ai/pattern-types/governors)). I did not find a memory pattern in the large design systems I checked.

**Illustration:** "strategy" (a pinboard) or a new piece: a card index with one card pulled forward.

---

### 3.10 Many agents: handoffs and conflicts

One agent is a tool. Several agents on the same workspace are a system, and systems need traffic rules: who holds an object, what happens when two agents want the same row, and how a handoff stays visible in the trace.

**When to use:** When agents hand work to other agents, run as subagents of a main agent, or can touch the same object at the same time.

**Anatomy**

- **Orchestration view.** The main agent and its subagents, each with state and current step.
- **Handoff line.** "Research agent handed 6 sources to Writing agent", visible in the trace.
- **Ownership marker.** Which agent currently holds an object. Others wait or ask.
- **Conflict card.** When two agents, or an agent and a person, want to change the same thing: both proposals, side by side, and who decides.

**States:** Holding, Waiting for another agent, Conflict, Resolved.

**Example copy**

- Handoff: "Research agent finished. Writing agent is drafting from 6 sources."
- Waiting: "Waiting for Pricing agent to finish page 7."
- Conflict: "Pricing agent and Ana Kim both changed the price on page 7. Keep Ana's · Keep agent's · Compare"

**Do**

- Show subagents as part of the parent task, not as separate notifications.
- Let a person always win a conflict by default, and say so.
- Keep one shared trace for the whole task, so a handoff never loses the reasoning that came before.

**Don't**

- Let conflicting changes resolve silently, last write wins.
- Show every subagent as its own badge in the main UI.

**Status:** Partly proposal. shadcn AI Elements includes a Subagent pattern and Trace covers subagents ([shadcn/ui, AI Elements](https://ui.shadcn.com/docs/ai-elements)). Atlassian describes shared presence and identity for teams of people and agents, including multiplayer as one of four modes ([Atlassian, AMP](https://atlassian.design/amp)). Primer's accessibility principles cover working with many agents at once ([Primer, Copilot principles](https://primer.style/accessibility/foundations/copilot-principles/)). I did not find a conflict resolution pattern in the systems I checked.

**Illustration:** "workshop" (several hands on one bench); a new piece: two trays connected by a conveyor with a card mid transfer.

---

### 3.11 Your design system, read by agents

The other half of AX is designing **with** agents. Coding agents now build interfaces from your design system. If they cannot read current guidance, they guess, and their guesses come from last year's training data.

**When to use:** If your team, or anyone using your system, builds UI with coding agents.

**Anatomy, three layers**

- **Read:** docs as Markdown pages or an llms.txt index, so an agent can load current guidance.
- **Ask:** an MCP server, so an agent can look up components, tokens and usage rules when it needs them.
- **Check:** rules, linters or audits that verify the result follows the system.

**Example copy (for your docs site)**

- "Use with AI: point your agent to /llms.txt, or connect our MCP server."
- "Every page is available as Markdown. Add .md to the URL."

**Do**

- Ship all three layers. Reading without checking means the agent drifts.
- Write usage rules as rules ("Use Banner for page level messages, not Toast"), not as mood.
- Include your agent patterns in what the agent can read, so agents build AX correctly too.

**Don't**

- Rely on the agent's training data for current guidance.
- Treat an MCP server as the finish line. It is the access layer, not the quality layer.

**Seen in:** Carbon's hosted MCP includes a code audit tool, alongside llms.txt ([Carbon MCP](https://www.carbondesignsystem.com/getting-started/carbon-mcp/overview), [Carbon llms.txt](https://www.carbondesignsystem.com/llms.txt)). Primer's MCP includes lint_css and component usage guidelines ([Primer MCP](https://primer.style/product/getting-started/foundations/mcp/)). Atlassian offers llms.txt, a public MCP and a CLI ([Atlassian, With AI](https://atlassian.design/get-started/with-ai)). shadcn offers MCP, llms.txt and Markdown pages ([shadcn/ui MCP](https://ui.shadcn.com/docs/mcp)). Cloudscape offers llms.txt and every page as Markdown ([Cloudscape, AI tools support](https://cloudscape.design/get-started/for-developers/ai-tools-support/index.html.md)). Figma Code Connect gives agents imports and snippets for connected components ([Figma, Code Connect](https://developers.figma.com/docs/figma-mcp-server/code-connect-integration/)).

**Illustration:** "design-systems" (a library shelf) with a small agent reading from it.

---

## 4. State vocabulary and agent copy

### 4.1 Shared state names

Use these names on every surface: cards, notifications, logs, filters and the API. Starting from GitLab's set (Running, Needs input, Completed, Failed, Canceled, from [GitLab Pajamas](https://design.gitlab.com/patterns/duo-agents-and-flows/)), I add the states the patterns above need. Rename them to fit your product, but keep one name per meaning.

| State | Definition | Who acts next | Notify? |
|---|---|---|---|
| Queued | Task received, not started yet. | Agent | No |
| Planning | Building or revising a plan. | Agent | No |
| Waiting for approval | Plan or action proposed, nothing done until a person decides. | Person | Yes |
| Working | Executing steps. | Agent | No |
| Needs input | Blocked on a question only a person can answer. | Person | Yes |
| Paused | Stopped on purpose by a person or by a limit. Resumes where it left off. | Person | Only if paused by a limit |
| Ready for review | Done, output waiting to be accepted. | Person | Yes |
| Completed | Done and accepted, or done with nothing to review. | Nobody | Optional |
| Failed | Could not finish. Work so far is kept. Reason available. | Person | Yes |
| Stopped | Ended early by a person. Says who and when. | Nobody | No |
| Reverted | Changes from this run were undone. Says who and when. | Nobody | No |

Rules for the vocabulary:

- A state names who acts next. If you cannot tell from the name, rename it.
- Only states where a person acts next should notify.
- Never show two states at once on one task. Pick the one that tells the person what to do.

### 4.2 How to write agent copy

**Voice: first person, plainly.** "I updated 12 pages" is clearer than "12 pages have been updated" and more honest than "We've got you covered". The agent is the actor; say so.

**Tense: present for doing, past for done, future only with a condition.**

- Doing: "Updating page 7 of 12"
- Done: "Updated 12 pages"
- Future: "I'll publish after you approve"

**Specific over soothing.** Name the object and the number. "Working on it" tells nothing. "Reading 6 support macros" tells the person whether to wait.

**Uncertainty: say what, why, and what you'd do.**

- Weak: "I might be wrong."
- Better: "Not sure about 2 prices. The sheet has two values for SKU 114. I used the lower one. Check?"

**Asking: one question, with options, and what happens meanwhile.**

- "Which refund policy applies? Old policy · New policy. I'll keep drafting the rest."

**Consequences before buttons.** The sentence above Approve says what happens and whether it can be undone. The button says the action: "Send 214 emails", not "OK".

**No fake feelings.** No "I'd be happy to", no apologies three times over. One "Sorry, that failed" is fine when it is followed by the next move.

**Words to retire:** "Processing", "Magic", "Something went wrong", "Almost there" (unless it is true and measurable).

---

## 5. Pre-ship checklist

Answer yes or no. Every no is a decision you should be able to defend.

**Delegation and plan**

- [ ] Does the person get a receipt the moment they delegate, with a link to where the task lives?
- [ ] Can they see what the agent is allowed to touch before it starts?
- [ ] For multi step or risky tasks, is there a plan they can edit before work begins?
- [ ] Are the agent's assumptions visible and editable?

**Progress**

- [ ] Is there a persistent status in place of a spinner?
- [ ] Does the status name the current step in plain words?
- [ ] Can the person pause, add an instruction and stop, without losing work done so far?
- [ ] Do notifications fire only when a person needs to act?
- [ ] Are state changes announced to screen readers?

**Approval**

- [ ] Is every action mapped to a rung on the approval ladder?
- [ ] Does each approval show the real artifact, not a description?
- [ ] Does it say whether the action can be undone?
- [ ] Is the decision kept in the record afterwards?
- [ ] Are many similar approvals grouped into one review?

**Result and undo**

- [ ] Does every run end with a summary of what changed and what did not?
- [ ] Is there a revert for every change that can be reverted?
- [ ] Are irreversible changes labelled as such, before and after?
- [ ] Does revert check for newer edits by people?

**Errors**

- [ ] Does every failure name the step, what was kept and the next move?
- [ ] Is there always a manual way to finish the task?

**Identity and explainability**

- [ ] Can people tell an agent from a person everywhere it appears?
- [ ] Does every agent change show the agent, who it acted for and a session link?
- [ ] Is AI output marked consistently, with a short explanation one click away?
- [ ] Is remembered context visible and removable?

**Vocabulary and copy**

- [ ] Do all surfaces use the same state names?
- [ ] Does each state make clear who acts next?
- [ ] Does the button text say the action, not "OK"?

**Design system for agents**

- [ ] Can a coding agent read your docs (Markdown or llms.txt)?
- [ ] Can it query them (MCP)?
- [ ] Can it check its result against your rules?
- [ ] Are your agent patterns part of what it can read?

---

## 6. State of the market

I checked 17 large design systems on their official sites, as of 10 December 2026, looking for three layers of AX: agent patterns for people, AI components, and docs that coding agents can read. This section summarizes what I found. "Not found" means I did not find it on the pages I checked, not that it cannot exist.

### The short version

- **5 of 17 go deep on agent patterns** beyond chat: session states, approvals, identity and presence, delegation. They are Cloudscape ([AWS](https://cloudscape.design/gen-ai/index.html.md)), Atlassian ([AMP](https://atlassian.design/amp)), GitLab Pajamas ([Agents and Flows](https://design.gitlab.com/patterns/duo-agents-and-flows/)), GitHub Primer ([Delegate](https://primer.style/product/scenario-patterns/delegate/)) and shadcn/ui with AI Elements ([AI Elements](https://ui.shadcn.com/docs/ai-elements)).
- **12 of 17 give coding agents access to docs** through MCP, llms.txt or Markdown pages. Making docs readable for agents is far more common than designing the experience of using an agent.
- **Partial coverage** comes from Fluent 2, Carbon, Ant Design X, SAP Fiori, Salesforce SLDS 2, PatternFly, Elastic EUI, Twilio Paste and Apple HIG: AI principles, AI components, labelling and explainability, or handoff, without a full set of agent patterns.
- **Material 3:** I found no agent guidance and no AI components ([Material 3](https://m3.material.io/)).

### What repeats across systems

- Agent identity kept distinct from people: Atlassian, Primer, GitLab.
- Visible status and a trail of steps: GitLab, Cloudscape, shadcn, Ant Design X, Primer.
- Approval friction matched to risk: Cloudscape, GitLab, Apple, shadcn.
- Steering after delegation: Primer, GitLab.
- Marking AI and explaining it: Carbon, GitLab, Fluent.
- Docs in three layers for coding agents (read, ask, check): Carbon, Atlassian, Primer, shadcn.

### Where systems disagree

- **Is an agent a teammate?** Atlassian: "Agents aren't replacing people; they're joining teams." ([AMP](https://atlassian.design/amp)). Fluent: "Avoid referring to agents as human-like or team members." ([Responsible AI](https://fluent2.microsoft.design/responsible-AI)). PatternFly asks AI to be approachable but not human ([PatternFly, AI principles](https://www.patternfly.org/ai/guidelines/ai-design-principles/)).
- **Is chat the home of the agent?** Atlassian designs agents for interaction outside the chat window too, in comments, mentions and tasks ([AMP](https://atlassian.design/amp)). Microsoft's guidance for MCP apps in Copilot says to extract capabilities rather than replicate whole interfaces ([Microsoft Learn](https://learn.microsoft.com/en-us/plugins/plugin-mcp-apps-ui-guidelines)). Most AI component sets still start from chat.

### Gaps I could not find covered

- Agents working outside the app window: menu bar, notch, system notifications.
- A shared vocabulary of agent states across systems. GitLab's is the cleanest single set.
- Cost and budget controls for agents in large design systems.
- Conflict resolution when several agents, or agents and people, change the same object.
- Public measurement of how well coding agents follow a design system.

These gaps are where the Proposal patterns in this guide come from.

### Full list checked

Cloudscape (AWS), Atlassian Design System, GitLab Pajamas, GitHub Primer, shadcn/ui and AI Elements, Microsoft Fluent 2, IBM Carbon, Ant Design X, SAP Fiori and Joule, Salesforce SLDS 2, Red Hat PatternFly, Elastic EUI, Twilio Paste, Apple HIG, Shopify Polaris, Adobe React Spectrum, Google Material 3. Sources for each are linked in the research page and in the chapters above.

---

## Closing

Agents are getting better at doing the work. Whether people actually let them do it still comes down to the interface around them.

If this guide helped, or you think a pattern is wrong, tell me. I update it as public systems change.

**Follow [@dawidwu on X](https://x.com/dawidwu)** for new patterns and updates. More of my work at **[dawidw.pl](https://dawidw.pl)**.

Dawid Woźniak, Product Designer, AI design.

---

### Sources

- Cloudscape, Generative AI: https://cloudscape.design/gen-ai/index.html.md
- Cloudscape, User authorized actions: https://cloudscape.design/gen-ai/patterns/user-authorized-actions/index.html.md
- Cloudscape, In-flow user input: https://cloudscape.design/gen-ai/patterns/in-flow-user-input/index.html.md
- Cloudscape, Progressive steps: https://cloudscape.design/gen-ai/patterns/progressive-steps/index.html.md
- Cloudscape, Timeline overview: https://cloudscape.design/gen-ai/patterns/timeline-overview/index.html.md
- Cloudscape, AI tools support: https://cloudscape.design/get-started/for-developers/ai-tools-support/index.html.md
- Atlassian, AMP: https://atlassian.design/amp
- Atlassian, AI Interaction Guidelines: https://atlassian.design/rovo-ui/ai-interaction-guidelines
- Atlassian, With AI: https://atlassian.design/get-started/with-ai
- GitLab Pajamas, Agents and Flows: https://design.gitlab.com/patterns/duo-agents-and-flows/
- GitLab Pajamas, Agent presence: https://design.gitlab.com/patterns/agent-presence
- GitLab Pajamas, AI-human interaction: https://design.gitlab.com/patterns/ai-human-interaction
- GitLab Pajamas, Duo Chat: https://design.gitlab.com/patterns/duo-chat
- Primer, Delegate: https://primer.style/product/scenario-patterns/delegate/
- Primer, Copilot accessibility principles: https://primer.style/accessibility/foundations/copilot-principles/
- Primer, Copilot accessibility practices: https://primer.style/accessibility/patterns/copilot-accessibility-practices/
- Primer, MCP: https://primer.style/product/getting-started/foundations/mcp/
- shadcn/ui, AI Elements: https://ui.shadcn.com/docs/ai-elements
- shadcn/ui, Changelog: https://ui.shadcn.com/docs/changelog
- shadcn/ui, MCP: https://ui.shadcn.com/docs/mcp
- Fluent 2, Responsible AI: https://fluent2.microsoft.design/responsible-AI
- Fluent 2, Wait UX: https://fluent2.microsoft.design/wait-ux/
- Microsoft Learn, MCP apps UX guidelines: https://learn.microsoft.com/en-us/plugins/plugin-mcp-apps-ui-guidelines
- Carbon for AI: https://www.carbondesignsystem.com/building-blocks/foundations/carbon-for-ai
- Carbon MCP: https://www.carbondesignsystem.com/getting-started/carbon-mcp/overview
- Ant Design X, ThoughtChain: https://x.ant.design/components/thought-chain/
- SAP Fiori, AI handoff: https://www.sap.com/design-system/fiori-design-ios/v26-1/in-app-ai-design/ai-handoff
- PatternFly, AI design principles: https://www.patternfly.org/ai/guidelines/ai-design-principles/
- Twilio Paste, AI experiences: https://paste-dsys.com/experiences/artificial-intelligence/
- Apple HIG, Generative AI: https://developer.apple.com/design/human-interface-guidelines/generative-ai
- Material 3: https://m3.material.io/
- Shape of AI, Governors: https://www.shapeof.ai/pattern-types/governors
- Agents & Humans: https://agentsandhumans.ai/patterns
- Satin, Review queue: https://uisatin.dev/ai-patterns/review-queue
- Satin, Agent undo log: https://uisatin.dev/ai-patterns/agent-undo-log
- Intuit Content Design, AI patterns: https://contentdesign.intuit.com/ai/ux-patterns/
- Figma, Code Connect: https://developers.figma.com/docs/figma-mcp-server/code-connect-integration/

---

## Appendix for the developer: illustration map

| Section | Existing illustration | New illustration idea |
|---|---|---|
| What AX is | agentic | Person and agent desks side by side |
| Principles | strategy | None needed |
| 3.1 Delegating | mentorship | Task card sliding into an agent's tray |
| 3.2 Plan and scope | process, strategy | Budget meter for cost |
| 3.3 Background work | agentic, end-to-end | Desk with a small status light for agents outside the window |
| 3.4 Approval ladder | audits | Gate: two posts with a card waiting |
| 3.5 Review queue | product, prototyping | Tray with a stack of cards, one lifted |
| 3.6 Undo and revert log | process | Stack of sheets, top one peeled back |
| 3.7 Errors | workshop | Track with a broken segment and a detour |
| 3.8 Identity and explainability | design-systems | Document with a hexagon stamp |
| 3.9 Memory | strategy | Card index with one card pulled forward |
| 3.10 Many agents | workshop | Two trays joined by a conveyor |
| 3.11 Design system for agents | design-systems | Shelf with an agent reading |
| Checklist | audits | None needed |
| State of the market | design-systems | None needed |
