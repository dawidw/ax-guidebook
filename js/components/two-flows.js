/** What is AX — Figma N1 two-flow panes (readable mock UI, not scaled Kettlewick demos). */

const UX_ROWS = [
  { account: "Alder & Finch", value: "$42k", renewal: "15 Jan", stage: "Upcoming" },
  { account: "Quarry Bay Foods", value: "$56k", renewal: "15 Jan", stage: "Contacted", highlight: true },
  { account: "Pellam Studio", value: "$28k", renewal: "15 Jan", stage: "Negotiating" },
  { account: "Marlow Row", value: "$31k", renewal: "15 Jan", stage: "Upcoming" },
];

const AX_BY_MOMENT = {
  brief: {
    status: "Queued",
    goal: "Goal: Prep Q1 renewals — read which accounts are due and flag any missing contacts.",
    steps: ["1. List renewals due in the next 60 days", "2. Pull contact history per account"],
    footer: "Will read: renewal dates and contacts. Will change: nothing yet. Will send: nothing.",
    showStart: true,
  },
  plan: {
    status: "Planning",
    goal:
      "Goal: I'll check 24 accounts, fix their contact data and draft renewal emails. Nothing is sent without your approval.",
    steps: [
      "1. Read the history of 24 accounts",
      "2. Write a health summary for each",
      "3. Find duplicate contacts and fix empty fields",
      "4. Check invoice status in billing",
      "5. Draft one renewal email per account",
    ],
    footer:
      "Will read: 24 accounts, billing. Will change: contact fields on up to 24 accounts. Will send: nothing.",
    showStart: true,
  },
  working: {
    status: "Working",
    goal: "Goal: Finish contact cleanup and draft renewals while you stay on other work.",
    steps: ["1. Read the history of 24 accounts", "2. Draft one renewal email per account"],
    footer: "Will read: accounts and billing. Will change: contact fields. Will send: nothing.",
    showStart: false,
  },
  needs: {
    status: "Needs input",
    goal: "Goal: Send six renewal emails after you approve wording and recipients.",
    steps: ["1. Draft emails", "2. Wait for your approval on each send"],
    footer: "Will read: nothing new. Will change: nothing until you approve. Will send: only after approval.",
    showStart: false,
  },
  review: {
    status: "Ready for review",
    goal: "Goal: Hand back six drafted emails and a summary of contact fixes for your review.",
    steps: ["1. Package drafts in the review queue", "2. Summarise what changed"],
    footer: "Will read: drafts. Will change: nothing. Will send: nothing.",
    showStart: false,
  },
  undo: {
    status: "Reverted",
    goal: "Goal: Undo contact field changes from the last run and restore prior values.",
    steps: ["1. List changes from the revert log", "2. Restore fields you select"],
    footer: "Will read: revert log. Will change: only what you confirm. Will send: nothing.",
    showStart: false,
  },
};

/** Figma segmented AX bars (flex weights ≈ segment widths at plan moment). */
const TIMELINE = [
  {
    reg: [{ k: "you", w: 1 }],
    ax: [
      { k: "you", w: 70 },
      { k: "agent", w: 260 },
    ],
  },
  {
    reg: [{ k: "you", w: 1 }],
    ax: [
      { k: "you", w: 70 },
      { k: "you", w: 60 },
      { k: "agent", w: 260 },
      { k: "person", w: 14 },
      { k: "agent", w: 330 },
      { k: "person", w: 14 },
      { k: "you", w: 80 },
      { k: "later", w: 91 },
    ],
  },
  {
    reg: [{ k: "you", w: 1 }],
    ax: [{ k: "agent", w: 1 }],
  },
  {
    reg: [{ k: "you", w: 1 }],
    ax: [
      { k: "agent", w: 6 },
      { k: "person", w: 1 },
      { k: "agent", w: 4 },
    ],
  },
  {
    reg: [{ k: "you", w: 1 }],
    ax: [
      { k: "agent", w: 5 },
      { k: "person", w: 1 },
      { k: "you", w: 4 },
    ],
  },
  {
    reg: [{ k: "you", w: 1 }],
    ax: [
      { k: "agent", w: 7 },
      { k: "person", w: 3 },
    ],
  },
];

const UX_STEP = [1, 2, 2, 3, 3, 3];
const UX_HIGHLIGHT = [0, 1, 1, 2, 2, 2];

function windowChrome(body) {
  return `<div class="wia-kw-window" role="group">
    <div class="wia-kw-bar" aria-hidden="true">
      <span class="wia-kw-dot"></span><span class="wia-kw-dot"></span><span class="wia-kw-dot"></span>
      <span class="wia-kw-bar-title">Kettlewick</span>
    </div>
    <div class="wia-kw-body">${body}</div>
  </div>`;
}

function uxTable(highlightIdx, stepNum) {
  const head = `<div class="wia-table-head wia-table-row">
    <span>Account</span><span>Value</span><span>Renewal</span><span>Stage</span>
  </div>`;
  const rows = UX_ROWS.map((r, i) => {
    const hi = i === highlightIdx ? " is-highlight" : "";
    return `<div class="wia-table-row${hi}">
      <span class="wia-account">${r.account}</span>
      <span>${r.value}</span><span>${r.renewal}</span><span>${r.stage}</span>
    </div>`;
  }).join("");
  const step = stepNum ?? 2;
  return windowChrome(`
    <p class="wia-pane-screen-title">Pipeline</p>
    <div class="wia-table">${head}${rows}</div>
    <div class="wia-step-counter">
      <span>You: step ${step}</span>
      <span class="wia-step-nums">1 &nbsp;·&nbsp; 2 &nbsp;·&nbsp; 3</span>
    </div>`);
}

function axSession(momentId) {
  const ax = AX_BY_MOMENT[momentId] || AX_BY_MOMENT.plan;
  const steps = ax.steps.map((s) => `<p class="wia-plan-step">${s}</p>`).join("");
  const start = ax.showStart
    ? `<button type="button" class="wia-start-btn" tabindex="-1">Start</button>`
    : "";
  return windowChrome(`
    <div class="wia-session-top">
      <p class="wia-pane-screen-title">Session</p>
      <span class="wia-session-status">${ax.status}</span>
    </div>
    <div class="wia-plan-card">
      <p class="wia-plan-goal">${ax.goal}</p>
      ${steps}
      <p class="wia-plan-footer">${ax.footer}</p>
      ${start}
    </div>`);
}

function segBar(segments) {
  return `<div class="tl-track" role="img" aria-hidden="true">${segments
    .map((s) => `<span class="tl-seg tl-${s.k}" style="flex:${s.w}"></span>`)
    .join("")}</div>`;
}

export function initTwoFlows(root, data) {
  if (!root || !data) return;
  const moments = data.moments || [];
  let idx = Math.max(0, moments.findIndex((m) => m.id === "plan"));
  if (idx === -1) idx = 0;

  root.innerHTML = `
    <div class="two-flows-controls">
      <div class="moment-pills v2-segmented" role="tablist" aria-label="Moments"></div>
      <div class="two-flows-buttons v2-toolbar">
        <button type="button" class="v2-btn" data-back>Back</button>
        <button type="button" class="v2-btn v2-btn-primary" data-next>Next moment</button>
        <button type="button" class="v2-btn" data-restart>Restart</button>
        <button type="button" class="v2-btn" data-play>Play</button>
      </div>
    </div>
    <div class="two-flows-grid">
      <div class="two-flows-pane">
        <h3>Regular UX: you steer</h3>
        <p class="pane-caption">Every change on screen follows something the person just did.</p>
        <div class="two-flows-pane-card wia-pane-card" data-ux-pane></div>
      </div>
      <div class="two-flows-pane">
        <h3>AX: you delegate</h3>
        <p class="pane-caption">They set the goal, check the plan, approve the risky parts and review the result.</p>
        <div class="two-flows-pane-card wia-pane-card" data-ax-pane></div>
      </div>
    </div>
    <div class="two-flows-timeline" data-timeline></div>
    <div class="tl-legend-chips" aria-label="Timeline legend">
      <span class="tl-chip tl-chip-you">you are working</span>
      <span class="tl-chip tl-chip-agent">the agent works</span>
      <span class="tl-chip tl-chip-person">a person is needed</span>
    </div>`;

  const pills = root.querySelector(".moment-pills");
  moments.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.textContent = m.label;
    b.dataset.i = String(i);
    pills.appendChild(b);
  });

  const uxPane = root.querySelector("[data-ux-pane]");
  const axPane = root.querySelector("[data-ax-pane]");
  const timelineEl = root.querySelector("[data-timeline]");
  let playTimer = null;

  const renderTimeline = () => {
    const t = TIMELINE[Math.min(idx, TIMELINE.length - 1)] || TIMELINE[0];
    timelineEl.innerHTML = `
      <div class="tl-row"><span class="tl-label">Regular UX</span>${segBar(t.reg)}</div>
      <div class="tl-row"><span class="tl-label">AX</span>${segBar(t.ax)}</div>`;
  };

  const render = () => {
    const m = moments[idx] || moments[0];
    pills.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    const hi = UX_HIGHLIGHT[Math.min(idx, UX_HIGHLIGHT.length - 1)] ?? 1;
    const step = UX_STEP[Math.min(idx, UX_STEP.length - 1)] ?? 2;
    uxPane.innerHTML = uxTable(hi, step);
    axPane.innerHTML = axSession(m.id);
    renderTimeline();
  };

  root.querySelector("[data-next]")?.addEventListener("click", () => {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    idx = Math.min(moments.length - 1, idx + 1);
    render();
  });
  root.querySelector("[data-back]")?.addEventListener("click", () => {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    idx = Math.max(0, idx - 1);
    render();
  });
  root.querySelector("[data-restart]")?.addEventListener("click", () => {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    idx = 0;
    render();
  });
  pills.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    idx = Number(b.dataset.i);
    render();
  });
  root.querySelector("[data-play]")?.addEventListener("click", () => {
    if (playTimer) clearInterval(playTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    playTimer = setInterval(() => {
      if (idx >= moments.length - 1) {
        clearInterval(playTimer);
        playTimer = null;
        return;
      }
      idx += 1;
      render();
    }, 2500);
  });

  render();
}