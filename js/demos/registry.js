import {
  agentHex,
  el,
  mountDemoBlock,
  pageTheme,
  posterOnly,
  reducedMotion,
  shell,
  stateBadge,
  STATES,
  syncStageTheme,
} from "../kettlewick/shared.js";

function toolbar(stage, states, onPick, current) {
  const bar = el("div", "kw-demo-toolbar");
  states.forEach((s) => {
    const b = el("button", "kw-btn kw-btn-ghost", s.label);
    b.type = "button";
    b.dataset.state = s.id;
    b.setAttribute("aria-pressed", s.id === current ? "true" : "false");
    b.addEventListener("click", () => onPick(s.id));
    bar.appendChild(b);
  });
  return bar;
}

function wrapStage(stage, inner, classes = "") {
  stage.className = `kw-stage kw-wide ${classes}`.trim();
  syncStageTheme(stage);
  stage.innerHTML = inner;
  return stage;
}

/* D4 Approval ladder */
export function mountD4(stage, { live } = {}) {
  let rung = "2";
  const render = () => {
    const r0 = `<motion style="padding:12px;color:var(--kw-muted);font-size:12px"><h5 style="margin:0 0 8px;font-size:11px;color:var(--kw-muted)">Rung 0</h5><ul class="kw-trace" style="margin:0"><li>Read 6 emails from Alder & Finch</li></ul><p class="kw-muted" style="margin:8px 0 0">No card. Logged in the trace only.</p></div>`;
    const r1 = `<div class="kw-card kw-ladder-rung"><h5>Rung 1</h5><p><strong>Allow Cleanup agent to edit contact fields?</strong></p><p class="kw-muted">It needs to fill 14 empty job titles.</p><div class="kw-row" style="margin-top:10px"><button type="button" class="kw-btn" data-r1="once">Just this time</button><button type="button" class="kw-btn kw-btn-person" data-r1="task">For this task</button><button type="button" class="kw-btn" data-r1="always">Always</button></div><p class="kw-trace" data-record hidden></p></span>`;
    const r2 = `<div class="kw-card kw-ladder-rung"><h5>Rung 2</h5><p><strong>Send renewal email to Alder & Finch</strong></p><div class="kw-email-preview"><motion>Subject: Renewal on 15 Jan</motion><br/>Hi team, Fernlight renewal is coming up...</div><p class="kw-muted">Renewal is on 15 Jan and there was no contact in 60 days.</p><p class="kw-muted">It goes out immediately. Sent email can't be unsent.</p><motion class="kw-row"><button type="button" class="kw-btn kw-btn-person" data-send>Send email</button><button type="button" class="kw-btn" data-edit>Edit</button><button type="button" class="kw-btn" data-reject>Reject</button></div><p class="kw-trace" data-record hidden></p></div>`;
    const r3 = `<header class="kw-card kw-ladder-rung"><h5>Rung 3</h5><p><strong>Delete 31 old contact records</strong></p><motion class="kw-muted">3 rows shown, +28 more. Can't be undone.</motion><label class="kw-muted">Type 31 contacts to confirm</label><input class="kw-field" type="text" data-confirm placeholder="31 contacts" style="margin:8px 0"/><button type="button" class="kw-btn kw-btn-person" data-delete disabled>Delete 31 contacts</button></div>`;
    wrapStage(
      stage,
      shell(
        `<p class="kw-muted" style="margin-bottom:8px">How bad if wrong? How hard to undo?</p><div class="kw-ladder">${r0}${r1}${r2}${r3}</motion>`,
        { title: "Agents session" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");

    stage.querySelector("[data-r1=task]")?.addEventListener("click", () => {
      const rec = stage.querySelector("[data-r1=task]")?.closest(".kw-card")?.querySelector("[data-record]");
      if (rec) {
        rec.hidden = false;
        rec.textContent = "Ana Kim allowed: edit contact fields for this task.";
      }
      live.textContent = "Rung 1: scoped trust granted for this task.";
    });
    stage.querySelector("[data-send]")?.addEventListener("click", () => {
      const rec = stage.querySelector("[data-send]")?.closest(".kw-card")?.querySelector("[data-record]");
      if (rec) {
        rec.hidden = false;
        rec.textContent = "Ana Kim approved: sent email to Alder & Finch · 14:02";
      }
      live.textContent = "Rung 2: email approved.";
    });
    stage.querySelector("[data-reject]")?.addEventListener("click", () => {
      live.textContent = "Okay, I won't send it. I'll keep the draft in Drafts.";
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
  return { describe: "Four approval rungs from silent trace to typed confirmation, all in Kettlewick gray with blue only when you must act." };
}

/* D12 State vocabulary */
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
    wrapStage(
      stage,
      shell(
        `<div class="kw-glossary">
          <aside class="kw-glossary-rail">${rail}</aside>
          <div class="kw-card">
            <p><strong>Prep Q1 renewals</strong> · Research agent</p>
            <p>${stateBadge(sid)}</p>
            <p>Who acts next: <strong style="color:var(--kw-person)">${st.person ? "You" : "Agent"}</strong> ${st.person ? "🔔" : ""}</p>
            <motion class="kw-row" style="margin-top:10px">
              <button type="button" class="kw-btn" data-prev>Previous state</button>
              <button type="button" class="kw-btn kw-btn-person" data-next>Next state</button>
            </motion>
          </div>
        </div>`,
        { title: "Agents" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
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
  return { describe: "Eleven shared state names; blue and the bell appear only when a person acts next." };
}

/* D5 Review queue */
export function mountD5(stage, { live } = {}) {
  const items = [
    { flag: true, note: "Not sure: the contact left the company in October.", account: "Hollin Dental" },
    { flag: true, note: "Not sure: legacy plan pricing.", account: "Quarry Bay Foods" },
    { flag: false, account: "Alder & Finch" },
    { flag: false, account: "Pellam Studio" },
  ];
  let i = 0;
  let reviewed = 0;
  const render = () => {
    const cur = items[i % items.length];
    const rail = items
      .map(
        (it, j) =>
          `<div class="${it.flag ? "flagged" : ""}">${j + 1}. ${it.account}${it.flag ? " · flagged" : ""}</div>`
      )
      .join("");
    const batchDisabled = reviewed < 2;
    wrapStage(
      stage,
      shell(
        `<motion style="margin-bottom:8px"><strong>18 drafted renewal emails. 3 flagged for your attention.</strong></motion>
        <div class="kw-queue-layout">
          <div class="kw-queue-rail">${rail}</div>
          <div class="kw-card">
            ${cur.flag ? `<p style="color:var(--kw-person)">${cur.note}</p>` : ""}
            <p class="kw-muted">Based on: renewal terms, last 3 emails, health summary</p>
            <motion class="kw-email-preview">Draft to ${cur.account}...</motion>
            <p>Progress: <strong>${reviewed} of 18 reviewed</strong></p>
            <p class="kw-row">Approve <span class="kw-kbd" data-k="ret">Return</span> Edit <span class="kw-kbd" data-k="e">E</span> Skip <span class="kw-kbd" data-k="s">S</span></p>
            <button type="button" class="kw-btn" data-batch ${batchDisabled ? "disabled" : ""}>Approve remaining 9 unflagged</button>
          </div>
        </div>`,
        { title: "Review" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
  };
  render();
  const onKey = (e) => {
    if (!stage.closest(".kw-demo-block")?.contains(document.activeElement) && document.activeElement !== document.body) return;
    const key = e.key.toLowerCase();
    if (key === "enter") {
      e.preventDefault();
      stage.querySelector('[data-k="ret"]')?.classList.add("is-lit");
      reviewed += 1;
      i += 1;
      live.textContent = `Approved item. ${reviewed} of 18 reviewed.`;
      render();
    } else if (key === "e") {
      live.textContent = "Edit mode for current draft.";
      stage.querySelector('[data-k="e"]')?.classList.add("is-lit");
    } else if (key === "s") {
      reviewed += 1;
      i += 1;
      live.textContent = "Skipped item, kept as draft.";
      render();
    }
  };
  window.addEventListener("keydown", onKey);
  stage.tabIndex = 0;
  return {
    describe: "Review queue with flagged items first, keyboard shortcuts, and batch approve locked until you have reviewed enough.",
    destroy: () => window.removeEventListener("keydown", onKey),
  };
}

/* D6 Revert log */
export function mountD6(stage, { live } = {}) {
  let reverted = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<motion class="kw-card">
          <p><strong>Cleanup agent · Merge duplicate contacts</strong> · started by Ana Kim · Today 14:02</p>
          <ul style="padding-left:18px;font-size:12px">
            <li>Merged Dana Whitlock into Dana Whitlock-Ames · Alder & Finch ${reverted ? "· Reverted" : ""}</li>
            <li>Filled job title: Head of Ops · Pellam Studio ${reverted ? "· Reverted" : ""}</li>
            <li style="color:var(--kw-person)">Quarry Bay Foods: edited by Tom Reyes after this run. Conflict.</li>
            <li class="kw-muted">Renewal email sent to Orchard Line. Can't be unsent.</li>
          </ul>
          <button type="button" class="kw-btn kw-btn-person" data-revert>${reverted ? "Reverted 30 of 31" : "Revert 30 of 31 changes"}</button>
          ${reverted ? '<p class="kw-muted">Ana Kim reverted 30 changes · Fri 09:02. 1 skipped because of a newer edit.</p>' : ""}
        </div>`,
        { title: "Activity" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-revert]")?.addEventListener("click", () => {
      if (!reverted) {
        reverted = true;
        live.textContent = "Reverted 30 of 31 changes. Conflict row and sent email stay marked.";
        render();
      }
    });
  };
  render();
  return { describe: "Revert log with conflict row and irreversible sent email; revert run keeps honest limits." };
}

/* D10b Conflict */
export function mountD10b(stage, { live } = {}) {
  let resolved = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<div class="kw-card">
          <p><strong>Cleanup agent and Tom Reyes both changed the primary contact on Quarry Bay Foods.</strong></p>
          <motion class="kw-row" style="align-items:stretch;margin:10px 0">
            <motion class="kw-card" style="flex:1"><p class="kw-muted">Tom Reyes · 14:31</p><p>Priya Nair</p></div>
            <div class="kw-card" style="flex:1"><p class="kw-muted">Cleanup agent · 14:32</p><p>Dana Whitlock-Ames</p></span>
          </motion>
          ${resolved ? "<p class=\"kw-muted\">Kept Tom Reyes version.</p>" : '<div class="kw-row"><button type="button" class="kw-btn kw-btn-person" data-keep-tom>Keep Tom\'s</button><button type="button" class="kw-btn" data-keep-agent>Keep agent\'s</button><button type="button" class="kw-btn">Compare</button></div>'}
          <p class="kw-muted" style="margin-top:8px">People win by default.</p>
        </motion>`,
        { title: "Quarry Bay Foods", sidebar: true }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/span>/g, "</div>").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-keep-tom]")?.addEventListener("click", () => {
      resolved = true;
      live.textContent = "Kept Tom's contact. People win by default.";
      render();
    });
  };
  render();
  return { describe: "Conflict card with two proposals side by side; people win by default." };
}

/* Stub-style but interactive smaller demos */
export function mountD1(stage, { live } = {}) {
  let sent = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<div class="kw-row" style="align-items:flex-start">
          <div class="kw-card" style="flex:1;max-width:420px">
            <label class="kw-muted">Task</label>
            <textarea class="kw-field" rows="3">Prep Q1 renewals: check each account, fix contact data, draft renewal emails.</textarea>
            <div class="kw-row" style="margin:8px 0">${['<span class="kw-chip">24 accounts, renewing Jan to Mar <button type="button" aria-label="Remove">×</button></span>', '<span class="kw-chip">Pricing sheet Dec 2026 <button type="button">×</button></span>'].join("")}</div>
            <p class="kw-muted">Research agent can read all accounts and edit contact fields. It can't send email or change deal values.</p>
            <button type="button" class="kw-btn kw-btn-primary" data-send ${sent ? "disabled" : ""}>Delegate</button>
          </motion>
          <div style="flex:1">
            ${sent ? `<div class="kw-toast">Task received. Research agent is reading 24 accounts. Follow along in Agents.</motion>${stateBadge("planning", "Planning")}` : '<p class="kw-muted">Sessions panel</p>'}
          </div>
        </div>`
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-send]")?.addEventListener("click", () => {
      sent = true;
      live.textContent = "Task received with scope summary and receipt toast.";
      render();
    });
  };
  render();
  return { describe: "Delegate sheet with context chips, scope line, and receipt." };
}

export function mountD2(stage, { live } = {}) {
  let approved = false;
  const render = () => {
    const body = approved
      ? `<p>${stateBadge("working")} I'll check 24 accounts...</p><ul class="kw-trace"><li>Read the history of 24 accounts</li></ul>`
      : `<p><strong>Goal:</strong> I'll check 24 accounts, fix their contact data and draft renewal emails.</p>
      <ol style="font-size:12px;padding-left:18px"><li>Read the history of 24 accounts</li><li>Write a health summary for each</li><li>Find duplicate contacts</li><li>Check invoice status in billing</li><li>Draft one renewal email per account</li></ol>
      <p class="kw-muted">Will read: 24 accounts. Will change: contact fields. Will send: nothing.</p>
      <p>Assumption: I'm assuming Renewal date means contract end date. <button type="button" class="kw-btn kw-btn-ghost" data-edit>Edit</button></p>
      <button type="button" class="kw-btn kw-btn-person" data-start>Start</button>`;
    wrapStage(stage, shell(`<div class="kw-card">${body}</motion>`, { title: "Session" }));
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-start]")?.addEventListener("click", () => {
      approved = true;
      live.textContent = "Plan approved; work begins.";
      render();
    });
  };
  render();
  return { describe: "Plan card with steps, touches, and editable assumptions." };
}

export function mountD2b(stage, { live } = {}) {
  let paused = true;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<div class="kw-card">
          <p>Estimated: about 40 web lookups. Stop if it goes over 60?</p>
          <motion style="height:6px;background:var(--kw-border);border-radius:99px;margin:8px 0"><motion style="height:100%;width:100%;background:var(--kw-person);border-radius:99px"></div>
          <p>${paused ? stateBadge("paused", "Paused") : stateBadge("working")} ${paused ? "Paused at your limit of 60 lookups." : "52 of 60 lookups used"}</p>
          ${paused ? '<div class="kw-row"><button type="button" class="kw-btn" data-cont>Continue</button><button type="button" class="kw-btn kw-btn-person" data-finish>Finish with what I have</button></div>' : ""}
        </motion>`,
        { title: "Session" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-finish]")?.addEventListener("click", () => {
      paused = false;
      live.textContent = "Finished with partial lookups; session moves to review.";
      render();
    });
  };
  render();
  return { describe: "Budget meter pauses at limit with continue or finish choices." };
}

export function mountD3(stage, { live } = {}) {
  wrapStage(
    stage,
    shell(
      `<p>${stateBadge("working")} Prep Q1 renewals · Research agent</p>
      <div class="kw-row"><span class="kw-card">Alder & Finch<br/><span class="kw-muted">Reading history (3 of 24)</span></span>
      <span class="kw-card">Marlow Row<br/><span class="kw-muted">Waiting for billing.</span></span></div>
      <ul class="kw-trace"><li>Read 6 emails from Alder & Finch</li><li>Found 2 duplicate contacts</li></ul>`,
      { title: "Pipeline" }
    )
  );
  return { describe: "Background work with per-card status lines and trace, not a spinner." };
}

export function mountD3b(stage, { live } = {}) {
  let mode = "work";
  const render = () => {
    const msg =
      mode === "work"
        ? "Working on step 5"
        : mode === "pause"
          ? "Paused after step 5. Nothing was changed after your pause."
          : "Stopped by Ana Kim at step 6. Steps 1 to 5 are kept.";
    wrapStage(
      stage,
      shell(
        `<p>${stateBadge(mode === "pause" ? "paused" : mode === "stop" ? "stopped" : "working")} ${msg}</p>
        <div class="kw-row"><button type="button" class="kw-btn" data-pause>Pause</button><button type="button" class="kw-btn" data-inst>Add instruction</button><button type="button" class="kw-btn" data-stop>Stop</button></div>`,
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
  return { describe: "Steering bar: pause, add instruction, stop without silent discard." };
}

export function mountD3c(stage, { live } = {}) {
  let open = true;
  const render = () => {
    wrapStage(
      stage,
      `<div class="kw-device-pair">
        <div><div class="kw-menubar">${agentHex()}<button type="button" class="kw-btn kw-btn-ghost" data-pop>3 agents</button></div>
        ${open ? '<motion class="kw-card" style="margin:12px">Research agent needs you: 1 question<p class="kw-muted">Which price applies to legacy plan accounts?</p><button type="button" class="kw-btn kw-btn-person">Answer in Kettlewick</button></div>' : '<p class="kw-muted" style="padding:12px">3 agents working. None need you.</p>'}
        </div>
        <motion class="kw-phone"><p style="font-size:11px" class="kw-muted">Lock screen</p><motion class="kw-card">${stateBadge("needs")} Research agent needs you</motion></motion>`,
      false
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-pop]")?.addEventListener("click", () => {
      open = !open;
      render();
    });
  };
  render();
  return { describe: "Menu bar and lock screen surface one attention state, not three pings." };
}

export function mountD4b(stage, { live } = {}) {
  let answered = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<p>${stateBadge("working")} Drafting 14 of 18 emails...</p>
        ${answered ? '<p class="kw-muted">You chose: Ask me per account</p>' : `<div class="kw-card"><p><strong>Which price applies to accounts on the legacy plan?</strong></p><p class="kw-muted">4 accounts on the 2023 plan; sheet has two values.</p><div class="kw-row"><button type="button" class="kw-btn kw-btn-person" data-ans>Ask me per account</button><button type="button" class="kw-btn">Old price</button><button type="button" class="kw-btn">New price</button></div><p class="kw-muted">I'll keep drafting the 18 emails that don't depend on this.</p></div>`}`,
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
  return { describe: "In-flow question with options while progress continues underneath." };
}

export function mountD7(stage, { live } = {}) {
  wrapStage(
    stage,
    shell(
      `<motion class="kw-row" style="align-items:stretch">
        <motion class="kw-card" style="flex:1"><p>The billing sync didn't respond on step 4.</p><button type="button" class="kw-btn">Retry</button><button type="button" class="kw-btn kw-btn-person">Continue without</button></div>
        <div class="kw-card" style="flex:1"><p>Updated 9 of 12 deals. 3 locked by finance.</p><button type="button" class="kw-btn kw-btn-person">Unlock and continue</button></div>
      </motion>`,
      { title: "Session" }
    )
  );
  stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
  return { describe: "Recovery cards for tool failure and partial completion without red error banners." };
}

export function mountD8(stage, { live } = {}) {
  wrapStage(
    stage,
    shell(
      `<p><span class="kw-avatar">TR</span> Tom Reyes edited primary contact</p>
      <p>${agentHex()} <span class="kw-muted">Cleanup agent is editing Job title</span></p>
      <p class="kw-muted">Edited by Cleanup agent, on behalf of Ana Kim · View session</p>`,
      { title: "Deal detail" }
    )
  );
  return { describe: "Hexagon agent mark, round people avatars, fixed attribution order." };
}

export function mountD8b(stage, { live } = {}) {
  let open = false;
  let edited = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<motion class="kw-card"><p>${agentHex()} Health summary ${edited ? "(edited by you)" : ""}</p>
        <p>Account engagement is steady; renewal risk low.</p>
        ${open ? '<div class="kw-card">Written by Research agent from 3 sources.<br/>Based on: Support emails (Nov 2026), Renewal terms, Usage notes</div>' : ""}
        <button type="button" class="kw-btn" data-pop>${open ? "Hide" : "Explain"}</button>
        ${edited ? '<button type="button" class="kw-btn" data-restore>Restore AI version</button>' : '<button type="button" class="kw-btn" data-edit>Edit</button>'}
        </div>`,
        { title: "Health" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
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
  return { describe: "AI marker popover with sources and restore after human edit." };
}

export function mountD9(stage, { live } = {}) {
  let paused = false;
  const render = () => {
    wrapStage(
      stage,
      shell(
        `<p class="kw-muted">I'll remember that invoices go to finance@ first. <button type="button" class="kw-btn kw-btn-ghost">Undo</button></p>
        <div class="kw-card"><p><strong>What I'm using for this task</strong></p>
        <p class="${paused ? "kw-muted" : ""}">Pellam Studio contact is Priya · <button type="button" class="kw-btn kw-btn-ghost" data-pause>${paused ? "Resume" : "Pause for this task"}</button></p></motion>`,
        { title: "Context" }
      )
    );
    stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
    stage.querySelector("[data-pause]")?.addEventListener("click", () => {
      paused = !paused;
      live.textContent = paused ? "Memory paused for this task." : "Memory active again.";
      render();
    });
  };
  render();
  return { describe: "Memory moment and context panel with pause for one task." };
}

export function mountD10a(stage, { live } = {}) {
  wrapStage(
    stage,
    shell(
      `<ul style="font-size:12px;padding-left:16px">
        <li><strong>Prep Q1 renewals</strong> (parent)</li>
        <li style="margin-left:12px">${stateBadge("completed", "Completed")} Research agent</li>
        <li style="margin-left:12px">${stateBadge("working")} Cleanup agent · Handoff: 22 summaries received</li>
        <li style="margin-left:12px">${stateBadge("queued", "Queued")} Outreach agent · Waiting for Cleanup</li>
      </ul>`,
      { title: "Orchestration" }
    )
  );
  return { describe: "Parent task with subagents and visible handoff line." };
}

export function mountD11(stage, { live } = {}) {
  wrapStage(
    stage,
    `<motion class="kw-shell-nosidebar kw-main" style="background:var(--kw-ground)">
      <p class="kw-wordmark">Kettlewick design system</p>
      <div class="kw-card"><p>Use with AI: point your agent to /llms.txt, or connect our MCP server.</p>
      <p class="kw-code">1 issue: Toast used for a page level message. Use Banner.</p>
      <p class="kw-muted">Use Banner for page level messages, not Toast.</p></div>
    </motion>`,
    false
  );
  stage.innerHTML = stage.innerHTML.replace(/<motion/g, "<div").replace(/<\/motion>/g, "</div>");
  return { describe: "Docs page with read, ask, check layers and audit output." };
}

export function mountD13(stage, { live } = {}) {
  let after = true;
  const render = () => {
    const before =
      "We've got you covered! Processing your renewals... Almost there. Something went wrong. [OK]";
    const text = after
      ? "Updated 9 of 12 deals. 3 are locked by finance. Unlock them and continue?"
      : before;
    const btn = after ? "Unlock 3 deals" : "OK";
    wrapStage(
      stage,
      shell(
        `<div class="kw-row" style="margin-bottom:8px"><button type="button" class="kw-btn" data-toggle>${after ? "Before" : "After"}</button></div>
        <div class="kw-card"><p>${text}</p><button type="button" class="kw-btn kw-btn-person">${btn}</button></div>`,
        { title: "Copy" }
      )
    );
    stage.querySelector("[data-toggle]")?.addEventListener("click", () => {
      after = !after;
      render();
    });
  };
  render();
  return { describe: "Before and after agent copy: specific tense, consequences before buttons." };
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

export function mountAllDemos() {
  Object.entries(DEMOS).forEach(([id, meta]) => {
    const article = document.getElementById(meta.pattern);
    if (!article) return;
    mountDemoBlock(article, id, meta.title, "Interactive Kettlewick UI (sample data).", meta.mount, {
      proposal: meta.proposal,
    });
  });
}