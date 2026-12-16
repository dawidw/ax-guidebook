import { layoutWiaPaneScale, WIA_PANE_WIDTH } from "../kettlewick/scale.js";

/** What is AX — Figma N1 two-flow panes (readable mock UI, scaled not reflowed). */

const UX_ROWS = [
  { account: "Alder & Finch", value: "$42k", renewal: "15 Jan", stage: "Upcoming" },
  { account: "Quarry Bay Foods", value: "$56k", renewal: "15 Jan", stage: "Contacted", highlight: true },
  { account: "Pellam Studio", value: "$28k", renewal: "15 Jan", stage: "Negotiating" },
  { account: "Marlow Row", value: "$31k", renewal: "15 Jan", stage: "Upcoming" },
];

const AX_BY_MOMENT = {
  brief: {
    status: "Draft",
    briefText: "Prep Q1 renewals: read which accounts are due and flag missing contacts",
    scope: "24 accounts",
  },
  plan: {
    status: "Queued",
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

function uxWindowChrome(body, { screen = "Pipeline" } = {}) {
  return `<div class="wia-kw-scale-inner" style="width:${WIA_PANE_WIDTH}px">
  <div class="wia-kw-window wia-kw-window--ux" role="group">
    <div class="wia-kw-bar" aria-hidden="true">
      <span class="wia-kw-dot"></span><span class="wia-kw-dot"></span><span class="wia-kw-dot"></span>
      <span class="wia-kw-bar-title">Kettlewick</span>
    </div>
    <div class="wia-kw-body">
      <header class="wia-kw-topbar">
        <div class="wia-kw-topbar-left">
          <p class="wia-pane-screen-title">${screen}</p>
          <p class="wia-kw-meta">Thu 10 Dec · 14:02</p>
        </div>
        <div class="wia-kw-topbar-actions wia-kw-topbar-actions--ux">
          <button type="button" class="wia-ux-tool-btn" tabindex="-1">Filter</button>
          <button type="button" class="wia-ux-tool-btn wia-ux-tool-btn--primary" tabindex="-1">New email</button>
        </div>
      </header>
      ${body}
    </div>
  </div></div>`;
}

function axWindowChrome(body, { screen = "Pipeline", statusPill = "" } = {}) {
  const pill = statusPill ? `<span class="wia-kw-working-pill">${statusPill}</span>` : "";
  return `<div class="wia-kw-scale-inner" style="width:${WIA_PANE_WIDTH}px">
  <div class="wia-kw-window wia-kw-window--ax" role="group">
    <div class="wia-kw-bar" aria-hidden="true">
      <span class="wia-kw-dot"></span><span class="wia-kw-dot"></span><span class="wia-kw-dot"></span>
      <span class="wia-kw-bar-title">Kettlewick</span>
    </div>
    <div class="wia-kw-body">
      <header class="wia-kw-topbar">
        <div class="wia-kw-topbar-left">
          <p class="wia-pane-screen-title">${screen}</p>
          <p class="wia-kw-meta">Thu 10 Dec · 14:02</p>
        </div>
        <div class="wia-kw-topbar-actions">
          ${pill}
          <button type="button" class="wia-delegate-btn wia-kw-delegate-top" tabindex="-1">Delegate</button>
        </div>
      </header>
      ${body}
    </div>
  </div></div>`;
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
  const step = stepNum ?? 1;
  return uxWindowChrome(
    `<div class="wia-table">${head}${rows}</div>
    <div class="wia-step-counter">
      <span>You: step ${step}</span>
      <span class="wia-step-nums">1 &nbsp;·&nbsp; 2 &nbsp;·&nbsp; 3</span>
    </div>`,
    { screen: "Pipeline" }
  );
}

function axSession(momentId) {
  if (momentId === "brief") {
    const ax = AX_BY_MOMENT.brief;
    return axWindowChrome(
      `<div class="wia-brief-card">
        <p class="wia-brief-goal">${ax.briefText}</p>
        <p class="wia-brief-scope"><span class="wia-scope-chip">${ax.scope}</span></p>
        <button type="button" class="wia-delegate-btn" tabindex="-1">Delegate</button>
      </div>`,
      { screen: "New task", statusPill: ax.status }
    );
  }

  const ax = AX_BY_MOMENT[momentId] || AX_BY_MOMENT.plan;
  const steps = ax.steps.map((s) => `<p class="wia-plan-step">${s}</p>`).join("");
  const start = ax.showStart
    ? `<button type="button" class="wia-start-btn" tabindex="-1">Start</button>`
    : "";
  return axWindowChrome(
    `<div class="wia-plan-card">
      <p class="wia-plan-goal">${ax.goal}</p>
      ${steps}
      <p class="wia-plan-footer">${ax.footer}</p>
      ${start}
    </div>`,
    { screen: "Session", statusPill: ax.status }
  );
}

function segBar(segments) {
  return `<div class="tl-track" role="img" aria-hidden="true">${segments
    .map((s) => `<span class="tl-seg tl-${s.k}" style="flex:${s.w}"></span>`)
    .join("")}</div>`;
}

const MEDIA_ICONS = {
  play: `<svg class="v2-media-svg" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M4 2.5v9l8-4.5z"/></svg>`,
  pause: `<svg class="v2-media-svg" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" fill="currentColor"/><rect x="8" y="2" width="3" height="10" fill="currentColor"/></svg>`,
  replay: `<svg class="v2-media-svg" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M7 2.2a4.8 4.8 0 1 1-4.1 2.3H3.5L6 7.2 8.5 4.7H6.7A3.2 3.2 0 1 0 7 10.2a3.2 3.2 0 0 0 2.2-.9l1.1 1.1A4.8 4.8 0 0 1 7 13a4.8 4.8 0 0 1 0-9.6V2.2z"/></svg>`,
};

function stepNum(i) {
  return String(i + 1).padStart(2, "0");
}

export function initTwoFlows(root, data) {
  if (!root || !data) return;
  const moments = data.moments || [];
  let idx = 0;
  const taskTitle = (data.task || "Prep Q1 renewals").trim();

  root.innerHTML = `
    <motion.div class="two-flows-block">
      <p class="two-flows-kicker">Same task, two flows</p>
      <div class="two-flows-task-hero">
        <p class="two-flows-task-eyebrow">Task for both</p>
        <p class="two-flows-task-title">${taskTitle}</p>
      </motion.div>
      <hr class="two-flows-rule" />
      <div class="two-flows-pane-labels">
        <p class="two-flows-pane-label">Regular UX: you steer every change</p>
        <p class="two-flows-pane-label">AX: you delegate, supervise, and review</p>
      </div>
      <motion.div class="two-flows-stepper-row">
        <div class="two-flows-stepper" data-stepper role="tablist" aria-label="Moments"></div>
        <button type="button" class="v2-btn v2-btn-primary v2-btn-media" data-play-pause aria-label="Play">
          <span class="v2-media-icon" data-media-icon>${MEDIA_ICONS.play}</span>
          <span data-media-label>Play</span>
        </button>
      </motion.div>
      <div class="two-flows-grid">
        <motion.div class="two-flows-pane">
          <div class="two-flows-pane-card wia-pane-card" data-ux-pane></div>
        </motion.div>
        <motion.div class="two-flows-pane">
          <div class="two-flows-pane-card wia-pane-card" data-ax-pane></div>
        </motion.div>
      </motion.div>
      <div class="two-flows-timeline" data-timeline></div>
      <div class="tl-legend-chips" aria-label="Timeline legend">
        <span class="tl-chip tl-chip-you">you are working</span>
        <span class="tl-chip tl-chip-agent">the agent works</span>
        <span class="tl-chip tl-chip-person">a person is needed</span>
      </div>
    </motion.div>`.replace(/motion\.div/g, "div");

  const stepper = root.querySelector("[data-stepper]");
  moments.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.className = "two-flows-step";
    b.dataset.i = String(i);
    b.innerHTML = `<span class="two-flows-step-num">${stepNum(i)}</span><span class="two-flows-step-text">${m.label}</span>`;
    stepper.appendChild(b);
  });

  const uxPane = root.querySelector("[data-ux-pane]");
  const axPane = root.querySelector("[data-ax-pane]");
  const timelineEl = root.querySelector("[data-timeline]");
  const playBtn = root.querySelector("[data-play-pause]");
  const mediaIcon = root.querySelector("[data-media-icon]");
  const mediaLabel = root.querySelector("[data-media-label]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playTimer = null;

  const syncMediaBtn = () => {
    if (!playBtn) return;
    const atEnd = idx >= moments.length - 1;
    const mode = playTimer ? "pause" : atEnd ? "replay" : "play";
    const label = mode === "play" ? "Play" : mode === "pause" ? "Pause" : "Replay";
    if (mediaIcon) mediaIcon.innerHTML = MEDIA_ICONS[mode];
    if (mediaLabel) mediaLabel.textContent = label;
    playBtn.setAttribute("aria-label", label);
  };

  const renderTimeline = () => {
    const t = TIMELINE[Math.min(idx, TIMELINE.length - 1)] || TIMELINE[0];
    timelineEl.innerHTML = `
      <div class="tl-row"><span class="tl-label">Regular UX</span>${segBar(t.reg)}</div>
      <div class="tl-row"><span class="tl-label">AX</span>${segBar(t.ax)}</div>`;
  };

  const render = () => {
    const m = moments[idx] || moments[0];
    stepper.querySelectorAll(".two-flows-step").forEach((b, i) => {
      b.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    const hi = UX_HIGHLIGHT[Math.min(idx, UX_HIGHLIGHT.length - 1)] ?? 0;
    const step = UX_STEP[Math.min(idx, UX_STEP.length - 1)] ?? 1;
    uxPane.innerHTML = uxTable(hi, step);
    axPane.innerHTML = axSession(m.id);
    layoutWiaPaneScale(uxPane);
    layoutWiaPaneScale(axPane);
    renderTimeline();
    syncMediaBtn();
  };

  const stopPlay = () => {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  };

  stepper.addEventListener("click", (e) => {
    const b = e.target.closest(".two-flows-step");
    if (!b) return;
    stopPlay();
    idx = Number(b.dataset.i);
    render();
  });

  playBtn?.addEventListener("click", () => {
    if (playTimer) {
      stopPlay();
      syncMediaBtn();
      return;
    }
    if (idx >= moments.length - 1) {
      idx = 0;
      render();
    }
    if (reducedMotion) {
      if (idx < moments.length - 1) {
        idx += 1;
        render();
      }
      return;
    }
    playTimer = setInterval(() => {
      if (idx >= moments.length - 1) {
        stopPlay();
        syncMediaBtn();
        return;
      }
      idx += 1;
      render();
    }, 2500);
    syncMediaBtn();
  });

  root.addEventListener("focusin", (e) => {
    if (e.target.closest("[data-stepper]")) stopPlay();
  });

  render();
}