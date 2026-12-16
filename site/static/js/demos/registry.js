import {
  agentHex,
  avatarAgent,
  avatarPerson,
  dealCard,
  doDont,
  docsShell,
  pipelineKanban,
  reducedMotion,
  shell,
  stateBadge,
  STATES,
  syncStageTheme,
  mountDemoBlock,
} from "../kettlewick/shared.js";
import { layoutKwScale } from "../kettlewick/scale.js";

function paint(stage, html) {
  stage.className = "kw-stage kw-size-wide";
  syncStageTheme(stage);
  const frag = document.createElement("div");
  frag.innerHTML = html.trim();
  const appRoot =
    frag.querySelector(".kw-app-canvas") ||
    frag.querySelector(".kw-window") ||
    frag.firstElementChild;
  if (!appRoot) {
    stage.innerHTML = html;
    return;
  }
  const stack = document.createElement("div");
  stack.className = "kw-demo-stack";
  const compare = appRoot.querySelector(".kw-compare");
  if (compare) {
    const out = document.createElement("div");
    out.className = "kw-compare-outside";
    out.appendChild(compare);
    stack.appendChild(appRoot);
    stack.appendChild(out);
  } else {
    stack.appendChild(appRoot);
  }
  stage.replaceChildren(stack);
}

function contrastVariants(stage, render) {
  return {
    dont: () => {
      stage.dataset.contrast = "dont";
      render();
    },
    do: () => {
      stage.dataset.contrast = "do";
      render();
    },
  };
}

const PIPE_CARDS = pipelineKanban({
  upcoming: [
    dealCard({
      company: "Alder & Finch",
      value: "$42k",
      stage: "Upcoming",
      mono: "AF",
      agentNote: "Reading history (3 of 24)",
    }),
    dealCard({ company: "Marlow Row", value: "$31k", stage: "Upcoming", mono: "MR", status: "Waiting for billing." }),
  ],
  contacted: [dealCard({ company: "Quarry Bay Foods", value: "$56k", stage: "Contacted", mono: "QB" })],
  negotiating: [dealCard({ company: "Pellam Studio", value: "$28k", stage: "Negotiating", mono: "PS" })],
});

export function mountD4(stage, { live } = {}) {
  const states = [
    { id: "pending", label: "Pending", person: true },
    { id: "approved", label: "Approved", person: false },
    { id: "edited", label: "Edited and approved", person: false },
    { id: "rejected", label: "Rejected", person: false },
    { id: "expired", label: "Expired", person: false },
  ];
  const parts = [
    { id: "action", label: "Action line" },
    { id: "preview", label: "Preview" },
    { id: "why", label: "Why" },
    { id: "reversibility", label: "Reversibility note" },
    { id: "decision", label: "Decision" },
    { id: "record", label: "Record" },
  ];
  let stateId = "pending";
  let showDont = stage.dataset.contrast === "dont";

  const render = () => {
    const approved = stateId === "approved" || stateId === "edited";
    const rejected = stateId === "rejected";
    const expired = stateId === "expired";
    const ladder = `
      <div class="kw-session-block">
        <div class="kw-session-meta">${stateBadge("waiting")}<span class="kw-muted">Cleanup agent · Merge duplicate contacts</span></div>
        <p class="kw-ladder-axis">How bad if wrong? How hard to undo?</p>
        <div class="kw-ladder kw-ladder-rows">
          <article class="kw-ladder-rung kw-rung-0 kw-card kw-card-flat">
            <h5>Rung 0</h5>
            <div class="kw-rung-silent">
              <p class="kw-muted">Just do it. No card.</p>
              <ul class="kw-trace"><li>Read 6 emails from Alder & Finch</li></ul>
            </div>
          </article>
          <article class="kw-ladder-rung kw-rung-1 kw-card">
            <h5>Rung 1</h5>
            <p><strong>Allow Cleanup agent to edit contact fields?</strong></p>
            <p class="kw-muted">It needs to fill 14 empty job titles.</p>
            <div class="kw-row" style="margin-top:auto;padding-top:10px">
              <button type="button" class="kw-btn" data-r1="once">Just this time</button>
              <button type="button" class="kw-btn kw-btn-person" data-r1="task">For this task</button>
              <button type="button" class="kw-btn" data-r1="always">Always</button>
            </div>
            <p class="kw-trace" data-record-r1 hidden></p>
          </article>
          <article class="kw-ladder-rung kw-rung-2 kw-card">
            <h5>Rung 2</h5>
            <p data-part="action"><strong>Send renewal email to Alder & Finch</strong></p>
            <div class="kw-email-preview" data-part="preview"><strong>Subject:</strong> Renewal on 15 Jan<br/>Hi team, Fernlight renewal is coming up...</div>
            <p class="kw-muted" data-part="why">Renewal is on 15 Jan and there was no contact in 60 days.</p>
            <p class="kw-muted" data-part="reversibility">It goes out immediately. Sent email can't be unsent.</p>
            <div class="kw-row" style="margin-top:auto" data-part="decision">
              <button type="button" class="kw-btn kw-btn-person" data-send ${approved || expired ? "disabled" : ""}>Send email</button>
              <button type="button" class="kw-btn" data-edit ${approved || expired ? "disabled" : ""}>Edit</button>
              <button type="button" class="kw-btn" data-reject ${approved || expired ? "disabled" : ""}>Reject</button>
            </div>
            <p class="kw-trace" data-part="record" data-record-r2 ${approved || rejected ? "" : "hidden"}>
              ${approved ? "Ana Kim approved: sent email to Alder & Finch · 14:02" : rejected ? "Okay, I won't send it. I'll keep the draft in Drafts." : expired ? "Expired: context changed before approval." : ""}
            </p>
          </article>
          <article class="kw-ladder-rung kw-rung-3 kw-card">
            <h5>Rung 3</h5>
            <p><strong>Delete 31 old contact records</strong></p>
            <ul class="kw-diff-list"><li>Dana Whitlock (merged)</li><li>Jordan Lee (merged)</li><li>Priya Nair (merged)</li></ul>
            <p class="kw-muted">+28 more. Can't be undone.</p>
            <label class="kw-field-label">Type 31 contacts to confirm</label>
            <input class="kw-field" type="text" data-confirm placeholder="31 contacts" />
            <button type="button" class="kw-btn kw-btn-person" data-delete disabled style="margin-top:8px">Delete 31 contacts</button>
          </article>
        </div>
        ${
          showDont
            ? `<div class="kw-compare kw-compare-only"><div class="kw-compare-col kw-dont"><p class="kw-compare-label">Don't</p><div class="kw-card kw-card-flat"><p><strong>Delete 31 contacts?</strong></p><p class="kw-muted">Same OK / Cancel on every action.</p><div class="kw-row"><button type="button" class="kw-btn">OK</button><button type="button" class="kw-btn">Cancel</button></div></div></div></div>`
            : doDont(
                `<div class="kw-card kw-card-flat"><p><strong>Delete 31 contacts?</strong></p><p class="kw-muted">Same OK / Cancel on every action.</p><div class="kw-row"><button type="button" class="kw-btn" disabled>OK</button><button type="button" class="kw-btn" disabled>Cancel</button></div></div>`,
                `<p class="kw-muted">Four friction levels: trace only, scoped trust chips, preview card, typed confirmation.</p>`
              )
        }
      </div>`;
    paint(stage, shell(ladder, { title: "Agents session" }));

    stage.querySelector("[data-r1=task]")?.addEventListener("click", () => {
      const rec = stage.querySelector("[data-record-r1]");
      if (rec) {
        rec.hidden = false;
        rec.textContent = "Ana Kim allowed: edit contact fields for this task.";
      }
      live.textContent = "Rung 1: scoped trust granted for this task.";
    });
    stage.querySelector("[data-send]")?.addEventListener("click", () => {
      stateId = "approved";
      live.textContent = "Rung 2: email approved.";
      render();
    });
    stage.querySelector("[data-reject]")?.addEventListener("click", () => {
      stateId = "rejected";
      live.textContent = "Okay, I won't send it. I'll keep the draft in Drafts.";
      render();
    });
    const inp = stage.querySelector("[data-confirm]");
    const del = stage.querySelector("[data-delete]");
    inp?.addEventListener("input", () => {
      del.disabled = inp.value.trim() !== "31 contacts";
    });
    del?.addEventListener("click", () => {
      live.textContent = "Rung 3: 31 contacts deleted after typed confirmation.";
    });
  };
  render();
  return {
    describe: "Four approval rungs side by side: silent trace, scoped trust, preview, typed confirmation.",
    states,
    parts,
    getState: () => stateId,
    setState: (id) => {
      if (states.some((s) => s.id === id)) {
        stateId = id;
        render();
      }
    },
    variants: {
      dont: () => {
        showDont = true;
        stage.dataset.contrast = "dont";
        render();
      },
      do: () => {
        showDont = false;
        stage.dataset.contrast = "do";
        render();
      },
    },
  };
}

export function mountD12(stage, { live } = {}) {
  let idx = 4;
  const order = ["queued", "planning", "waiting", "working", "needs", "working", "review", "completed"];
  const render = () => {
    const sid = order[idx];
    const st = STATES.find((s) => s.id === sid) || STATES[3];
    const rail = STATES.map(
      (s) =>
        `<button type="button" class="${s.id === sid ? "is-active" : ""}${s.person ? " is-person" : ""}" data-state="${s.id}">${stateBadge(s.id, s.label)}</button>`
    ).join("");
    paint(
      stage,
      shell(
        `<div class="kw-glossary">
          <aside class="kw-glossary-rail">${rail}</aside>
          <div class="kw-card">
            <p><strong>Prep Q1 renewals</strong> · Research agent ${avatarAgent("sm")}</p>
            <p>${stateBadge(sid)}</p>
            <p>Who acts next: <strong class="${st.person ? "kw-person-em" : ""}">${st.person ? "You" : "Agent"}</strong></p>
            <div class="kw-row" style="margin-top:12px">
              <button type="button" class="kw-btn" data-prev>Previous state</button>
              <button type="button" class="kw-btn kw-btn-person" data-next>Next state</button>
            </div>
          </div>
        </div>`,
        { title: "Agents" }
      )
    );
    stage.querySelectorAll(".kw-glossary-rail button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.state;
        idx = Math.max(0, order.indexOf(id));
        if (idx < 0) idx = order.findIndex((x) => x === id);
        render();
        live.textContent = `Session is now ${STATES.find((s) => s.id === id)?.label}.`;
      });
    });
    stage.querySelector("[data-next]")?.addEventListener("click", () => {
      idx = (idx + 1) % order.length;
      render();
      live.textContent = `Advanced to ${STATES.find((s) => s.id === order[idx])?.label}.`;
    });
    stage.querySelector("[data-prev]")?.addEventListener("click", () => {
      idx = (idx - 1 + order.length) % order.length;
      render();
    });
  };
  render();
  if (!reducedMotion()) {
    const timer = setInterval(() => {
      idx = (idx + 1) % order.length;
      render();
    }, 3500);
    stage.addEventListener("focusin", () => clearInterval(timer), { once: true });
  }
  return {
    describe: "Eleven shared state names; blue appears only when a person acts next.",
    getState: () => order[idx],
    setState: (id) => {
      const next = order.indexOf(id);
      if (next >= 0) {
        idx = next;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD5(stage, { live } = {}) {
  const items = [
    { flag: true, note: "Not sure: the contact left the company in October.", account: "Hollin Dental" },
    { flag: true, note: "Not sure: legacy plan pricing.", account: "Quarry Bay Foods" },
    { flag: false, account: "Alder & Finch" },
    { flag: false, account: "Pellam Studio" },
  ];
  let i = 0;
  let reviewed = 2;
  const render = () => {
    const cur = items[i % items.length];
    const rail = items
      .map(
        (it, j) =>
          `<div class="${it.flag ? "flagged" : ""}">${j + 1}. ${it.account}${it.flag ? " · flagged" : ""}</div>`
      )
      .join("");
    const batchDisabled = reviewed < 9;
    paint(
      stage,
      shell(
        `<p style="margin:0 0 10px;font-weight:600">18 drafted renewal emails. 3 flagged for your attention.</p>
        <div class="kw-queue-layout">
          <div class="kw-queue-rail">${rail}</div>
          <div class="kw-card">
            ${cur.flag ? `<p style="color:var(--kw-person);font-weight:600">${cur.note}</p>` : ""}
            <p class="kw-muted">Based on: renewal terms, last 3 emails, health summary</p>
            <div class="kw-email-preview"><strong>Draft to ${cur.account}</strong><br/>Hi, your Fernlight renewal is coming up on 15 Jan...</div>
            <p>Progress: <strong>${reviewed} of 18 reviewed</strong></p>
            <p class="kw-row">Approve <span class="kw-kbd" data-k="ret">Return</span> Edit <span class="kw-kbd" data-k="e">E</span> Skip <span class="kw-kbd" data-k="s">S</span></p>
            <button type="button" class="kw-btn" data-batch ${batchDisabled ? "disabled" : ""}>Approve remaining 9 unflagged</button>
          </div>
        </div>
        ${doDont(
          `<div class="kw-card"><p class="kw-muted">Modal per email. Approve all enabled at 0 reviewed.</p><button type="button" class="kw-btn" disabled>Approve all</button></div>`,
          `<p class="kw-muted">One queue, flagged first, keyboard flow, batch after review.</p>`
        )}`,
        { title: "Review" }
      )
    );
  };
  render();
  const onKey = (e) => {
    if (e.key.toLowerCase() === "enter") {
      e.preventDefault();
      stage.querySelector('[data-k="ret"]')?.classList.add("is-lit");
      reviewed += 1;
      i += 1;
      live.textContent = `Approved item. ${reviewed} of 18 reviewed.`;
      render();
    } else if (e.key.toLowerCase() === "e") {
      live.textContent = "Edit mode for current draft.";
      stage.querySelector('[data-k="e"]')?.classList.add("is-lit");
    } else if (e.key.toLowerCase() === "s") {
      reviewed += 1;
      i += 1;
      live.textContent = "Skipped item, kept as draft.";
      render();
    }
  };
  stage.addEventListener("keydown", onKey);
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", "Review queue demo. Click here to use keyboard shortcuts.");
  return {
    describe: "Review queue with flagged items first, keyboard shortcuts, batch approve locked until enough review.",
    getState: () => "flagged",
    setState: () => {
      render();
    },
    variants: contrastVariants(stage, render),
    destroy: () => stage.removeEventListener("keydown", onKey),
  };
}

export function mountD6(stage, { live } = {}) {
  let reverted = false;
  const render = () => {
    paint(
      stage,
      shell(
        `<div class="kw-card">
          <p><strong>Cleanup agent</strong> ${agentHex()} · Merge duplicate contacts · started by Ana Kim · Today 14:02</p>
          <ul style="padding-left:18px;font-size:12px;margin:12px 0">
            <li>Merged Dana Whitlock into Dana Whitlock-Ames · Alder & Finch ${reverted ? "· Reverted" : ""}</li>
            <li>Filled job title: Head of Ops · Pellam Studio ${reverted ? "· Reverted" : ""}</li>
            <li style="color:var(--kw-person)">Quarry Bay Foods: edited by Tom Reyes after this run. Conflict.</li>
            <li class="kw-muted">Renewal email sent to Orchard Line. Can't be unsent.</li>
          </ul>
          <button type="button" class="kw-btn kw-btn-person" data-revert>${reverted ? "Reverted 30 of 31" : "Revert 30 of 31 changes"}</button>
          ${reverted ? '<p class="kw-muted" style="margin-top:10px">Ana Kim reverted 30 changes · Fri 09:02. 1 skipped because of a newer edit.</p>' : ""}
        </div>
        ${doDont(
          `<button type="button" class="kw-btn" disabled>Undo all</button><p class="kw-muted">Claims to restore sent emails.</p>`,
          `<p class="kw-muted">Honest irreversible rows and conflict skip.</p>`
        )}`,
        { title: "Activity" }
      )
    );
    stage.querySelector("[data-revert]")?.addEventListener("click", () => {
      if (!reverted) {
        reverted = true;
        live.textContent = "Reverted 30 of 31 changes. Conflict row and sent email stay marked.";
        render();
      }
    });
  };
  render();
  return {
    describe: "Revert log with conflict row and irreversible sent email.",
    getState: () => (reverted ? "reverted" : "applied"),
    setState: (id) => {
      if (id === "reverted" && !reverted) {
        reverted = true;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD10b(stage, { live } = {}) {
  let resolved = false;
  const render = () => {
    paint(
      stage,
      shell(
        `<div class="kw-card">
          <p><strong>Cleanup agent and Tom Reyes both changed the primary contact on Quarry Bay Foods.</strong></p>
          <div class="kw-row" style="align-items:stretch;margin:12px 0">
            <div class="kw-card" style="flex:1;margin:0"><p class="kw-muted">${avatarPerson("Tom Reyes", "sm")} Tom Reyes · 14:31</p><p>Priya Nair</p></div>
            <div class="kw-card" style="flex:1;margin:0"><p class="kw-muted">${avatarAgent("sm")} Cleanup agent · 14:32</p><p>Dana Whitlock-Ames</p></div>
          </div>
          ${resolved ? '<p class="kw-muted">Kept Tom Reyes version.</p>' : '<div class="kw-row"><button type="button" class="kw-btn kw-btn-person" data-keep-tom>Keep Tom\'s</button><button type="button" class="kw-btn" data-keep-agent>Keep agent\'s</button><button type="button" class="kw-btn">Compare</button></div>'}
          <p class="kw-muted" style="margin-top:8px">People win by default. I'll keep Tom's unless you choose otherwise.</p>
        </div>
        ${doDont(
          `<p class="kw-muted">Last write wins with no trace.</p>`,
          `<p class="kw-muted">Both proposals visible before resolve.</p>`
        )}`,
        { title: "Quarry Bay Foods" }
      )
    );
    stage.querySelector("[data-keep-tom]")?.addEventListener("click", () => {
      resolved = true;
      live.textContent = "Kept Tom's contact. People win by default.";
      render();
    });
  };
  render();
  return {
    describe: "Conflict card with two proposals side by side.",
    getState: () => (resolved ? "resolved-tom" : "conflict"),
    setState: (id) => {
      if (id === "resolved-tom") {
        resolved = true;
        render();
      } else if (id === "conflict") {
        resolved = false;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD1(stage, { live } = {}) {
  let stateId = "draft";
  let showDont = stage.dataset.contrast === "dont";
  const render = () => {
    const sent = stateId === "received";
    const rejected = stateId === "rejected";
    const body = `${PIPE_CARDS}<div class="kw-delegate-layout">
      <div class="kw-sheet kw-card">
        <label class="kw-field-label">Task</label>
        <textarea class="kw-field" data-part="task" rows="3" ${sent || rejected ? "readonly" : ""}>Prep Q1 renewals: check each account, fix contact data, draft renewal emails.</textarea>
        <div class="kw-row" style="margin:10px 0 8px" data-part="chips">
          <span class="kw-chip">24 accounts, renewing Jan to Mar <button type="button" aria-label="Remove">×</button></span>
          <span class="kw-chip">Pricing sheet Dec 2026 <button type="button" aria-label="Remove">×</button></span>
        </div>
        <p class="kw-row" style="margin-bottom:10px" data-part="picker">${agentHex()} Research agent selected</p>
        <p class="kw-muted" data-part="scope" data-copy="scope-line">Research agent can read all accounts and edit contact fields. It can't send email or change deal values.</p>
        ${rejected ? '<p class="kw-muted" data-copy="rejected">This agent can\'t send email. Pick an agent with email access, or remove that step.</p>' : ""}
        <button type="button" class="kw-btn kw-btn-primary" data-send ${sent || rejected ? "disabled" : ""}>Delegate</button>
      </div>
      <div class="kw-sessions-panel">
        <h5>Agents</h5>
        ${
          sent
            ? `<div class="kw-toast" data-part="receipt" data-copy="receipt">Task received. Research agent is reading 24 accounts. Follow along in Agents.</div><div class="kw-session-row"><span>Prep Q1 renewals</span>${stateBadge("planning")}</div>`
            : '<p class="kw-muted">No open sessions</p>'
        }
      </div>
    </div>
    ${
      showDont
        ? `<div class="kw-compare kw-compare-only"><div class="kw-compare-col kw-dont"><p class="kw-compare-label">Don't</p><div class="kw-chat-dont">Thread with no receipt or scope line.</div></div></div>`
        : doDont(
            `<div class="kw-chat-dont">Thread with no receipt or scope line.</div>`,
            `<p class="kw-muted">Delegate sheet with context and scope summary.</p>`
          )
    }`;
    paint(stage, shell(body, { title: "Pipeline" }));
    stage.querySelector("[data-send]")?.addEventListener("click", () => {
      stateId = "received";
      live.textContent = "Task received with scope summary and receipt toast.";
      render();
    });
  };
  render();
  return {
    describe: "Delegate sheet with context chips, scope line, and receipt.",
    getState: () => stateId,
    setState: (id) => {
      if (["draft", "received", "rejected"].includes(id)) {
        stateId = id;
        render();
      }
    },
    variants: {
      dont: () => {
        showDont = true;
        stage.dataset.contrast = "dont";
        render();
      },
      do: () => {
        showDont = false;
        stage.dataset.contrast = "do";
        render();
      },
    },
  };
}

export function mountD2(stage, { live } = {}) {
  let approved = false;
  const render = () => {
    const body = approved
      ? `<div class="kw-plan-bar">${stateBadge("working")} I'll check 24 accounts, fix contact data, draft renewal emails.</div><ul class="kw-trace"><li>Read the history of 24 accounts</li></ul>`
      : `<div class="kw-card">
      <p><strong>Goal:</strong> I'll check 24 accounts, fix their contact data and draft renewal emails. Nothing is sent without your approval.</p>
      <ol style="font-size:12px;padding-left:18px;margin:10px 0"><li>Read the history of 24 accounts</li><li>Write a health summary for each</li><li>Find duplicate contacts and fix empty fields</li><li>Check invoice status in billing</li><li>Draft one renewal email per account</li></ol>
      <p class="kw-muted">Will read: 24 accounts, billing. Will change: contact fields on up to 24 accounts. Will send: nothing.</p>
      <p>Assumption: I'm assuming Renewal date means contract end date, not invoice date. <button type="button" class="kw-btn kw-btn-ghost" data-edit>Edit</button></p>
      <p class="kw-muted" style="text-align:right">Estimated: about 40 web lookups.</p>
      <button type="button" class="kw-btn kw-btn-person" data-start>Start</button>
    </div>
    ${doDont(
      `<p class="kw-muted">Paragraph of reassurance, no steps, no touches list.</p>`,
      `<p class="kw-muted">Numbered steps, touches, editable assumptions.</p>`
    )}`;
    paint(stage, shell(body, { title: "Session" }));
    stage.querySelector("[data-start]")?.addEventListener("click", () => {
      approved = true;
      live.textContent = "Plan approved; work begins.";
      render();
    });
  };
  render();
  return {
    describe: "Plan card with steps, touches, and editable assumptions.",
    getState: () => (approved ? "approved" : "proposed"),
    setState: (id) => {
      if (id === "approved") {
        approved = true;
        render();
      } else if (id === "proposed") {
        approved = false;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD2b(stage, { live } = {}) {
  let paused = true;
  const render = () => {
    paint(
      stage,
      shell(
        `<div class="kw-card">
          <p>Estimated: about 40 web lookups. Stop if it goes over 60?</p>
          <div class="kw-meter"><div class="kw-meter-fill" style="width:100%"></div></div>
          <p>${paused ? stateBadge("paused", "Paused") : stateBadge("working")} ${paused ? "Paused at your limit of 60 lookups. Continue, or finish with what I have?" : "52 of 60 lookups used"}</p>
          ${paused ? '<div class="kw-row"><button type="button" class="kw-btn" data-cont>Add 20 lookups</button><button type="button" class="kw-btn kw-btn-person" data-finish>Finish with what I have</button></div>' : ""}
        </div>
        ${doDont(`<p class="kw-muted">Used 47 lookups. (after the fact only)</p>`, `<p class="kw-muted">Meter and pause before the limit.</p>`)}`,
        { title: "Session" }
      )
    );
    stage.querySelector("[data-finish]")?.addEventListener("click", () => {
      paused = false;
      live.textContent = "Finished with partial lookups; session moves to review.";
      render();
    });
  };
  render();
  return {
    describe: "Budget meter pauses at limit with continue or finish choices.",
    getState: () => (paused ? "paused" : "within"),
    setState: (id) => {
      if (id === "paused") paused = true;
      else if (id === "within") paused = false;
      render();
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD3(stage, { live } = {}) {
  let stateId = "working";
  let showDont = stage.dataset.contrast === "dont";
  const badgeFor = {
    queued: "queued",
    working: "working",
    "needs-input": "needs",
    paused: "paused",
    completed: "completed",
    failed: "failed",
    stopped: "stopped",
  };
  const statusCopy = {
    queued: "Queued: Prep Q1 renewals",
    working: "Reading the support macros (3 of 9)",
    "needs-input": "Needs input: which macro applies to legacy accounts?",
    paused: "Paused after step 5. Nothing was changed after your pause.",
    completed: "Completed: 24 accounts reviewed",
    failed: "Failed on step 4. Work so far is kept.",
    stopped: "Stopped by Ana Kim. Steps 1 to 5 are kept.",
  };
  const render = () => {
    const badge = badgeFor[stateId] || "working";
    paint(
      stage,
      shell(
        `<div class="kw-board-panel">
        <div>${PIPE_CARDS}</div>
        <div class="kw-session-panel">
          <p style="margin:0 0 8px"><strong>Prep Q1 renewals</strong></p>
          <p data-part="status-line" data-copy="status">${statusCopy[stateId] || statusCopy.working}</p>
          <p data-part="badge">${stateBadge(badge)} Research agent</p>
          <ul class="kw-trace" data-part="trace"><li>Read 6 emails from Alder & Finch</li><li>Found 2 duplicate contacts</li><li>Checked invoice status</li></ul>
        </div>
      </div>
      ${
        showDont
          ? `<div class="kw-compare kw-compare-only"><div class="kw-compare-col kw-dont"><p class="kw-compare-label">Don't</p><div class="kw-spinner-dont">Processing...</div></div></div>`
          : doDont(
              `<div class="kw-spinner-dont">Processing...</div>`,
              `<p class="kw-muted">Per-card status lines and trace, no spinner.</p>`
            )
      }`,
        { title: "Pipeline" }
      )
    );
  };
  render();
  return {
    describe: "Background work with per-card status lines and trace.",
    getState: () => stateId,
    setState: (id) => {
      if (statusCopy[id]) {
        stateId = id;
        live.textContent = `State: ${id}.`;
        render();
      }
    },
    variants: {
      dont: () => {
        showDont = true;
        stage.dataset.contrast = "dont";
        render();
      },
      do: () => {
        showDont = false;
        stage.dataset.contrast = "do";
        render();
      },
    },
  };
}

export function mountD3b(stage, { live } = {}) {
  let mode = "work";
  const render = () => {
    const msg =
      mode === "work"
        ? "Working on step 5 of 5"
        : mode === "pause"
          ? "Paused after step 5. Nothing was changed after your pause."
          : "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept. Revert them?";
    paint(
      stage,
      shell(
        `<p>${stateBadge(mode === "pause" ? "paused" : mode === "stop" ? "stopped" : "working")} ${msg}</p>
        <ul class="kw-trace"><li>Read 24 accounts</li><li>2 accounts left out: legal hold</li></ul>
        <div class="kw-steering-bar">
          <button type="button" class="kw-btn" data-pause>Pause</button>
          <button type="button" class="kw-btn" data-inst>Add instruction</button>
          <button type="button" class="kw-btn" data-stop>Stop</button>
        </div>
        ${mode === "stop" ? '<div class="kw-row"><button type="button" class="kw-btn">Keep</button><button type="button" class="kw-btn kw-btn-person">Revert steps 1 to 5</button></div>' : ""}
        ${doDont(`<p class="kw-muted">Stop clears the run. Empty session.</p>`, `<p class="kw-muted">Stop keeps completed steps and offers revert.</p>`)}`,
        { title: "Session" }
      )
    );
    stage.querySelector("[data-pause]")?.addEventListener("click", () => {
      mode = "pause";
      live.textContent = "Paused without losing completed steps.";
      render();
    });
    stage.querySelector("[data-stop]")?.addEventListener("click", () => {
      mode = "stop";
      live.textContent = "Stopped with option to revert kept steps.";
      render();
    });
  };
  render();
  return {
    describe: "Steering bar: pause, add instruction, stop without silent discard.",
    getState: () => mode,
    setState: (id) => {
      if (["work", "pause", "stop"].includes(id) || ["working", "paused", "stopped"].includes(id)) {
        mode = id === "working" ? "work" : id === "paused" ? "pause" : id === "stopped" ? "stop" : id;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD3c(stage, { live } = {}) {
  let mode = "one";
  const researchCard = `<div class="kw-card">${stateBadge("needs")} Research agent needs you: 1 question<p class="kw-muted" style="margin:8px 0">Which price applies to legacy plan accounts?</p><button type="button" class="kw-btn kw-btn-person">Answer in Kettlewick</button></div>`;
  const cleanupCard = `<div class="kw-card">${stateBadge("needs")} Cleanup agent needs you: 1 question<p class="kw-muted" style="margin:8px 0">Allow merge of 31 duplicate contacts on Alder & Finch?</p><button type="button" class="kw-btn kw-btn-person">Answer in Kettlewick</button></div>`;
  const render = () => {
    const agentsBtn =
      mode === "several"
        ? '<button type="button" class="kw-btn kw-btn-ghost">Agents <span class="kw-badge-count">2</span></button>'
        : '<button type="button" class="kw-btn kw-btn-ghost">Agents</button>';
    let appBody = '<p class="kw-muted" style="padding:12px">3 agents working. None need you.</p>';
    if (mode === "one") {
      appBody = `<div style="margin:12px">${researchCard}</div>`;
    } else if (mode === "several") {
      appBody = `<div style="margin:12px;display:grid;gap:12px">${researchCard}${cleanupCard}</div>`;
    }
    let lockBody = '<p class="kw-muted" style="padding:12px;font-size:11px">3 agents working. None need you.</p>';
    if (mode === "one") {
      lockBody = `<div class="kw-card">${stateBadge("needs")} Research agent needs you<p class="kw-muted">1 question about legacy pricing</p></div>`;
    } else if (mode === "several") {
      lockBody = `<div class="kw-card">${stateBadge("needs")} 2 agents need you<p class="kw-muted">Research agent: legacy pricing · Cleanup agent: merge duplicates</p></div>`;
    }
    paint(
      stage,
      `<div class="kw-window">
        <div class="kw-device-pair">
          <div>
            <div class="kw-menubar">${agentHex()}<span class="kw-muted">Kettlewick</span>
              ${agentsBtn}
            </div>
            ${appBody}
          </div>
          <div class="kw-phone"><p style="font-size:11px;margin:0 0 8px" class="kw-muted">Lock screen · Thu 11:20</p>${lockBody}</div>
        </div>
      </div>
      ${doDont(`<p class="kw-muted" style="padding:12px">Three status pings for routine updates.</p>`, `<p class="kw-muted" style="padding:12px">One attention state, same summary on Mac and phone.</p>`)}`
    );
  };
  render();
  return {
    describe: "Menu bar and lock screen surface one attention state.",
    getState: () => mode,
    setState: (id) => {
      if (["quiet", "one", "several"].includes(id)) {
        mode = id;
        live.textContent = `Outside window: ${id}.`;
        render();
      }
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD4b(stage, { live } = {}) {
  let answered = false;
  const render = () => {
    paint(
      stage,
      shell(
        `<p>${stateBadge("working")} Drafting 14 of 18 emails...</p>
        ${answered ? '<p class="kw-trace">You chose: Ask me per account</p>' : `<div class="kw-card"><p><strong>Which price applies to accounts on the legacy plan?</strong></p><p class="kw-muted">4 accounts are still on the 2023 plan and the pricing sheet has two values.</p><div class="kw-row"><button type="button" class="kw-btn kw-btn-person" data-ans>Ask me per account</button><button type="button" class="kw-btn">Old price</button><button type="button" class="kw-btn">New price</button></div><p class="kw-muted">I'll keep drafting the 18 emails that don't depend on this.</p></div>`}
        ${doDont(`<p class="kw-muted">Blocking modal: agent needs more information.</p>`, `<p class="kw-muted">In-flow question while status keeps counting.</p>`)}`,
        { title: "Session" }
      )
    );
    stage.querySelector("[data-ans]")?.addEventListener("click", () => {
      answered = true;
      live.textContent = "Answered while other work continues.";
      render();
    });
  };
  render();
  return {
    describe: "In-flow question with options while progress continues.",
    getState: () => (answered ? "answered" : "asked"),
    setState: (id) => {
      answered = id === "answered";
      render();
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD7(stage, { live } = {}) {
  paint(
    stage,
    shell(
      `<div class="kw-recovery-grid">
        <div class="kw-card"><p><strong>Tool failure</strong></p><p class="kw-muted">The billing sync didn't respond on step 4. I retried once.</p><div class="kw-row"><button type="button" class="kw-btn">Retry</button><button type="button" class="kw-btn kw-btn-person">Continue without</button></div></div>
        <div class="kw-card"><p><strong>Missing access</strong></p><p class="kw-muted">Can't edit deals in the Enterprise pipeline. Ask an admin.</p></div>
        <div class="kw-card" style="grid-column:span 2"><p><strong>Partial completion</strong></p><p>Updated 9 of 12 deals. 3 are locked by finance.</p><div class="kw-row"><button type="button" class="kw-btn kw-btn-person">Unlock and continue</button><button type="button" class="kw-btn">Revert 9 changes</button><button type="button" class="kw-btn">Finish these 3 myself</button></div></div>
      </div>
      ${doDont(`<p class="kw-muted">Something went wrong. Try again.</p>`, `<p class="kw-muted">Specific recovery paths per failure type.</p>`)}`,
      { title: "Session" }
    )
  );
  return {
    describe: "Recovery cards for tool failure and partial completion.",
    getState: () => "failed",
    setState: () => {},
    variants: contrastVariants(stage, () => {}),
  };
}

export function mountD8(stage, { live } = {}) {
  paint(
    stage,
    shell(
      `<div class="kw-card">
        <p class="kw-deal-meta"><strong>Quarry Bay Foods</strong> · $56k · Ren 15 Jan</p>
        <div class="kw-activity-row">${avatarPerson("Tom Reyes")}<div><strong>Tom Reyes</strong> edited primary contact<p class="kw-muted">14:28</p></div></div>
        <div class="kw-field-highlight">Job title ${agentHex(12)}<span class="kw-field-flag">${agentHex(10)}</span><p style="margin:8px 0 0">Head of Operations</p></div>
        <p class="kw-attribution">Edited by Cleanup agent, on behalf of Ana Kim · View session</p>
        <p class="kw-assignee">${stateBadge("needs")} Research agent · Needs input</p>
      </div>
      ${doDont(
        `<p class="kw-muted">Maya, your AI teammate ${avatarPerson("Maya")} with no on behalf of line.</p>`,
        `<p class="kw-muted">Hexagon mark, round people, fixed attribution order.</p>`
      )}`,
      { title: "Deal detail" }
    )
  );
  return {
    describe: "Hexagon agent mark, round people avatars, fixed attribution order.",
    getState: () => "working-here",
    setState: () => {},
    variants: contrastVariants(stage, () => {}),
  };
}

export function mountD8b(stage, { live } = {}) {
  let open = true;
  let edited = false;
  const render = () => {
    paint(
      stage,
      shell(
        `<div class="kw-card">
          <p>${agentHex()} <strong>Health summary</strong> ${edited ? '<span class="kw-muted">(edited by you)</span>' : ""}</p>
          <p>Account engagement is steady; renewal risk low for Q1.</p>
          ${open ? '<div class="kw-card kw-card-flat" style="margin-top:10px">Written by Research agent from 3 sources. Check before relying on it.<br/><span class="kw-muted">Based on: Support emails (Nov 2026), Renewal terms, Usage notes</span></div>' : ""}
          <div class="kw-row" style="margin-top:10px">
            <button type="button" class="kw-btn" data-pop>${open ? "Hide" : "Explain"}</button>
            ${edited ? '<button type="button" class="kw-btn" data-restore>Restore AI version</button>' : '<button type="button" class="kw-btn" data-edit>Edit sentence</button>'}
          </div>
        </div>
        ${doDont(`<p class="kw-muted">Sparkle icons on unrelated buttons.</p>`, `<p class="kw-muted">Hexagon marker tied to this field with sources.</p>`)}`,
        { title: "Health" }
      )
    );
    stage.querySelector("[data-pop]")?.addEventListener("click", () => {
      open = !open;
      render();
    });
    stage.querySelector("[data-edit]")?.addEventListener("click", () => {
      edited = true;
      render();
    });
    stage.querySelector("[data-restore]")?.addEventListener("click", () => {
      edited = false;
      live.textContent = "Restored AI version.";
      render();
    });
  };
  render();
  return {
    describe: "AI marker popover with sources and restore after human edit.",
    getState: () => (edited ? "edited" : open ? "open" : "ai"),
    setState: (id) => {
      if (id === "edited") edited = true;
      else if (id === "open") open = true;
      else if (id === "ai") {
        edited = false;
        open = false;
      } else if (id === "restored") {
        edited = false;
        open = false;
      }
      render();
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD9(stage, { live } = {}) {
  let paused = false;
  const render = () => {
    paint(
      stage,
      shell(
        `<p class="kw-muted">I'll remember that invoices go to finance@ first. <button type="button" class="kw-btn kw-btn-ghost">Undo</button></p>
        <div class="kw-card"><p><strong>What I'm using for this task</strong></p>
        <p class="${paused ? "kw-muted" : ""}">Pellam Studio contact is Priya, not Mateo · from your edit, 1 Dec
        <button type="button" class="kw-btn kw-btn-ghost" data-pause>${paused ? "Resume for this task" : "Pause for this task"}</button></p>
        <p class="kw-muted">Invoices go to finance@ first · saved today</p></div>
        ${doDont(`<p class="kw-muted">As I remember from March... (no source, no off switch)</p>`, `<p class="kw-muted">Visible source and pause for one task.</p>`)}`,
        { title: "Context" }
      )
    );
    stage.querySelector("[data-pause]")?.addEventListener("click", () => {
      paused = !paused;
      live.textContent = paused ? "Memory paused for this task." : "Memory active again.";
      render();
    });
  };
  render();
  return {
    describe: "Memory moment and context panel with pause for one task.",
    getState: () => (paused ? "paused-task" : "active"),
    setState: (id) => {
      paused = id === "paused-task";
      render();
    },
    variants: contrastVariants(stage, render),
  };
}

export function mountD10a(stage, { live } = {}) {
  paint(
    stage,
    shell(
      `<ul class="kw-orchestration-list">
        <li><strong>Prep Q1 renewals</strong> (parent task)</li>
        <li class="kw-nested">${stateBadge("completed", "Completed")} Research agent</li>
        <li class="kw-nested"><p class="kw-handoff">Research agent finished. Cleanup agent is fixing contact data for 22 accounts.</p>${stateBadge("working")} Cleanup agent</li>
        <li class="kw-nested">${stateBadge("queued", "Queued")} Outreach agent · Waiting for Cleanup agent to finish Pellam Studio</li>
      </ul>
      ${doDont(`<p class="kw-muted">Three separate sessions, three notifications, no parent.</p>`, `<p class="kw-muted">One parent, nested agents, visible handoff line.</p>`)}`,
      { title: "Orchestration" }
    )
  );
  return {
    describe: "Parent task with subagents and visible handoff line.",
    getState: () => "waiting-agent",
    setState: () => {},
    variants: contrastVariants(stage, () => {}),
  };
}

export function mountD11(stage, { live } = {}) {
  paint(
    stage,
    docsShell(`<p class="kw-wordmark">Kettlewick design system</p>
      <div class="kw-card">
        <p><strong>Use with AI</strong></p>
        <p class="kw-muted">Point your agent to /llms.txt, or connect our MCP server for read, ask, and check.</p>
        <p class="kw-code">1 issue: Toast used for a page level message on Pipeline.</p>
        <p><strong>Do:</strong> Use Banner for page level messages, not Toast.</p>
      </div>`)
  );
  return {
    describe: "Docs page with read, ask, check layers and audit output.",
    getState: () => "check",
    setState: (id) => {
      if (["read", "ask", "check"].includes(id)) {
        live.textContent = `Design system layer: ${id}.`;
      }
    },
    variants: contrastVariants(stage, () => {}),
  };
}

export function mountD13(stage, { live } = {}) {
  const onStateVocabPage = Boolean(stage.closest(".state-vocab-page"));
  if (onStateVocabPage) {
    const beforeCard =
      "<p>We've got you covered! Processing your renewals... Almost there. Something went wrong.</p>" +
      '<button type="button" class="kw-btn kw-btn-person">OK</button>';
    const afterCard =
      "<p>Updated 9 of 12 deals. 3 are locked by finance. Unlock them and continue?</p>" +
      '<button type="button" class="kw-btn kw-btn-person">Unlock 3 deals</button>';
    paint(
      stage,
      shell(
        `<div class="kw-copy-compare">
          <div class="kw-copy-column">
            <p class="kw-copy-column-label">Before</p>
            <div class="kw-card kw-copy-card">${beforeCard}</div>
          </div>
          <div class="kw-copy-column">
            <p class="kw-copy-column-label">After</p>
            <div class="kw-card kw-copy-card">${afterCard}</div>
          </div>
        </div>`,
        { title: "Copy" }
      )
    );
    return {
      describe: "Before and after agent copy on one screen.",
      getState: () => "both",
      setState: () => {},
      variants: {},
    };
  }
  let after = true;
  const render = () => {
    paint(
      stage,
      shell(
        `<div class="kw-row" style="margin-bottom:10px"><button type="button" class="kw-btn" data-toggle>${after ? "Show before" : "Show after"}</button></div>
        <div class="kw-card">
          <p>${after ? "Updated 9 of 12 deals. 3 are locked by finance. Unlock them and continue?" : "We've got you covered! Processing your renewals... Almost there. Something went wrong."}</p>
          <button type="button" class="kw-btn kw-btn-person">${after ? "Unlock 3 deals" : "OK"}</button>
        </div>
        ${doDont(
          `<p class="kw-muted">Vague reassurance, OK with no consequence named.</p>`,
          `<p class="kw-muted">Specific counts, named consequence before the button.</p>`
        )}`,
        { title: "Copy" }
      )
    );
    stage.querySelector("[data-toggle]")?.addEventListener("click", () => {
      after = !after;
      render();
    });
  };
  render();
  return {
    describe: "Before and after agent copy: specific tense, consequences before buttons.",
    getState: () => (after ? "after" : "before"),
    setState: (id) => {
      after = id !== "before";
      render();
    },
    variants: {
      dont: () => {
        after = false;
        render();
      },
      do: () => {
        after = true;
        render();
      },
    },
  };
}

export const DEMOS = {
  d1: { mount: mountD1, pattern: "pattern-1-delegating-a-task", title: "Demo D1 · Delegating a task", slug: "delegate" },
  d2: { mount: mountD2, pattern: "pattern-2-plan-and-scope", title: "Demo D2 · Plan and scope", slug: "plan" },
  d2b: { mount: mountD2b, pattern: "pattern-2-plan-and-scope", title: "Demo D2b · Cost and budget", slug: "budget", proposal: true },
  d3: { mount: mountD3, pattern: "pattern-3-background-work-and-progress", title: "Demo D3 · Background work", slug: "background" },
  d3b: { mount: mountD3b, pattern: "pattern-3-background-work-and-progress", title: "Demo D3b · Steering", slug: "steering" },
  d3c: { mount: mountD3c, pattern: "pattern-3-background-work-and-progress", title: "Demo D3c · Outside the window", slug: "outside-window", proposal: true },
  d4: { mount: mountD4, pattern: "pattern-4-asking-for-approval-the-approval-ladde", title: "Demo D4 · Approval ladder", slug: "approval-ladder" },
  d4b: { mount: mountD4b, pattern: "pattern-4-asking-for-approval-the-approval-ladde", title: "Demo D4b · In-flow question", slug: "question" },
  d5: { mount: mountD5, pattern: "pattern-5-handing-off-the-result-the-review-queu", title: "Demo D5 · Review queue", slug: "review-queue" },
  d6: { mount: mountD6, pattern: "pattern-6-undo-and-the-revert-log", title: "Demo D6 · Revert log", slug: "revert-log" },
  d7: { mount: mountD7, pattern: "pattern-7-errors-and-recovery", title: "Demo D7 · Errors and recovery", slug: "recovery" },
  d8: { mount: mountD8, pattern: "pattern-8-identity-presence-and-explainability", title: "Demo D8 · Identity and presence", slug: "identity" },
  d8b: { mount: mountD8b, pattern: "pattern-8-identity-presence-and-explainability", title: "Demo D8b · AI marker", slug: "ai-marker" },
  d9: { mount: mountD9, pattern: "pattern-9-memory-and-context", title: "Demo D9 · Memory and context", slug: "memory", proposal: true },
  d10a: { mount: mountD10a, pattern: "pattern-10-many-agents-handoffs-and-conflicts", title: "Demo D10a · Handoff", slug: "handoff" },
  d10b: { mount: mountD10b, pattern: "pattern-10-many-agents-handoffs-and-conflicts", title: "Demo D10b · Conflict card", slug: "conflict" },
  d11: { mount: mountD11, pattern: "pattern-11-your-design-system-read-by-agents", title: "Demo D11 · Design system for agents", slug: "design-system" },
  d12: { mount: mountD12, pattern: "state-names", title: "Demo D12 · State vocabulary", slug: "state-vocabulary" },
  d13: { mount: mountD13, pattern: "agent-copy", title: "Demo D13 · Agent copy", slug: "agent-copy" },
};

function enrichApi(raw, pageMeta, stageEl, rerender) {
  const states = raw?.states?.length ? raw.states : pageMeta.states || [];
  const parts = raw?.parts?.length ? raw.parts : pageMeta.parts || [];
  const fallbackState = pageMeta.defaultState || states[0]?.id || "default";
  return {
    describe: raw?.describe || "",
    states,
    parts,
    getState: raw?.getState || (() => fallbackState),
    setState: (id) => {
      if (raw?.setState) raw.setState(id);
      else rerender();
    },
    variants: raw?.variants || {
      dont: () => {
        stageEl.dataset.contrast = "dont";
        rerender();
      },
      do: () => {
        stageEl.dataset.contrast = "do";
        rerender();
      },
    },
    destroy: raw?.destroy,
  };
}

export function mountAllDemos() {
  Object.entries(DEMOS).forEach(([id, meta]) => {
    const article = document.getElementById(meta.pattern);
    if (!article) return;
    mountDemoBlock(article, id, meta.title, "Interactive Kettlewick UI (sample data).", meta.mount, {
      proposal: meta.proposal,
    });
  });
}

/** Mount one demo into a bare stage element (pattern and simple pages). */
export function mountDemo(demoId, stageEl, options = {}) {
  if (!stageEl) return null;
  if (stageEl.dataset.serverRendered === "true" || stageEl.hasAttribute("data-server-rendered")) {
    syncStageTheme(stageEl);
    layoutKwScale(stageEl.closest(".kw-stage-wrap"));
    return { dispose() {} };
  }
  const entry = DEMOS[demoId];
  if (!entry) return null;

  stageEl.classList.add("kw-stage", "kw-size-wide");
  const wrap = stageEl.closest(".kw-stage-wrap") || stageEl.parentElement;
  const multipage = document.body.classList.contains("site-multipage");
  const patternStage = Boolean(stageEl.closest(".pattern-page"));
  const narrativeNatural = Boolean(stageEl.closest(".kw-stage-wrap.is-stage-natural"));
  const flowStage = Boolean(stageEl.closest(".two-flows-stage-host"));
  const multipageWrapClass = patternStage
    ? narrativeNatural
      ? "is-stage-natural"
      : "is-stage-scaled"
    : flowStage
      ? "is-flow-scaled"
      : "is-page-stage";
  const wrapClass = multipage ? `kw-stage-wrap ${multipageWrapClass}` : "kw-stage-wrap is-compact";
  if (wrap && !wrap.classList.contains("kw-stage-wrap")) {
    const shellEl = document.createElement("div");
    shellEl.className = wrapClass;
    stageEl.replaceWith(shellEl);
    shellEl.appendChild(stageEl);
  } else if (wrap) {
    wrap.classList.remove(
      "is-compact",
      "is-page-stage",
      "is-stage-scaled",
      "is-stage-natural",
      "is-flow-scaled"
    );
    if (multipage) wrap.classList.add(multipageWrapClass);
    else wrap.classList.add("is-compact");
  }

  const live =
    options.live ||
    stageEl.parentElement?.querySelector(".kw-demo-sr") ||
    stageEl.parentElement?.querySelector("[aria-live]");
  if (live && !live.getAttribute("aria-live")) {
    live.setAttribute("aria-live", "polite");
  }

  const pageMeta = options.meta || {};
  let api = {};
  const rerender = () => {
    syncStageTheme(stageEl);
    const raw = entry.mount(stageEl, {
      live,
      compact: !multipage,
      rerender,
      meta: pageMeta,
      getState: () => api.getState?.(),
    });
    api = enrichApi(raw, pageMeta, stageEl, rerender);
  };
  rerender();
  const scaledWrap = stageEl.closest(".kw-stage-wrap");
  if (scaledWrap && !scaledWrap.classList.contains("is-stage-natural")) {
    layoutKwScale(scaledWrap);
  }
  return api;
}