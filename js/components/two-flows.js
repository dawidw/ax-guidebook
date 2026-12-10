import { mountDemo } from "../demos/registry.js";
import { shell, syncStageTheme } from "../kettlewick/shared.js";
import { RENEWAL_PIPELINE } from "../kettlewick/pipeline-fixture.js";

/** Timeline segments per moment index (flex weights). */
const TIMELINE = [
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "you", w: 0.35 }, { k: "agent", w: 0.65 }] },
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "you", w: 0.2 }, { k: "agent", w: 0.8 }] },
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "agent", w: 1 }] },
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "agent", w: 0.6 }, { k: "person", w: 0.4 }] },
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "agent", w: 0.5 }, { k: "person", w: 0.5 }] },
  { reg: [{ k: "you", w: 1 }], ax: [{ k: "agent", w: 0.7 }, { k: "person", w: 0.3 }] },
];

function segBar(segments) {
  return `<div class="tl-track" role="img" aria-hidden="true">${segments
    .map((s) => `<span class="tl-seg tl-${s.k}" style="flex:${s.w}"></span>`)
    .join("")}</div>`;
}

function mountUxPipeline(host) {
  host.innerHTML = `<div class="kw-stage-wrap is-flow-scaled"><div class="kw-stage kw-size-wide" data-ux-inner></div></div>`;
  const stage = host.querySelector("[data-ux-inner]");
  syncStageTheme(stage);
  stage.innerHTML = shell(RENEWAL_PIPELINE, { title: "Pipeline", compact: true });
}

function mountAxDemo(host, demoId) {
  host.innerHTML = `<div class="kw-stage-wrap is-flow-scaled"><div class="kw-stage kw-size-wide" data-ax-inner></div><div class="kw-demo-sr" aria-live="polite"></div></div>`;
  const stage = host.querySelector("[data-ax-inner]");
  const live = host.querySelector(".kw-demo-sr");
  mountDemo(demoId, stage, { live });
}

export function initTwoFlows(root, data) {
  if (!root || !data) return;
  const moments = data.moments || [];
  let idx = 0;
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
        <h3>Regular UX</h3>
        <p class="pane-caption">You steer every step yourself.</p>
        <div class="two-flows-pane-card">
          <div class="two-flows-stage-host" data-ux-host></div>
          <p class="two-flows-step">You: step <span data-ux-step>1</span><span class="two-flows-step-sep"> / </span><span class="two-flows-step-total">1 2 3</span></p>
        </div>
        <p class="ux-left-text visually-hidden"></p>
      </div>
      <div class="two-flows-pane">
        <h3>AX</h3>
        <p class="pane-caption">You set the goal and supervise.</p>
        <div class="two-flows-pane-card">
          <div class="two-flows-stage-host" data-ax-host></div>
        </div>
      </div>
    </div>
    <div class="two-flows-timeline" data-timeline></div>
    <div class="tl-legend-chips" aria-label="Timeline legend">
      <span class="tl-chip tl-chip-you">You working</span>
      <span class="tl-chip tl-chip-agent">Agent working</span>
      <span class="tl-chip tl-chip-person">Person needed</span>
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

  const uxText = root.querySelector(".ux-left-text");
  const uxStep = root.querySelector("[data-ux-step]");
  const uxHost = root.querySelector("[data-ux-host]");
  const axHost = root.querySelector("[data-ax-host]");
  const timelineEl = root.querySelector("[data-timeline]");
  let playTimer = null;

  const renderTimeline = () => {
    const t = TIMELINE[Math.min(idx, TIMELINE.length - 1)] || TIMELINE[0];
    timelineEl.innerHTML = `
      <div class="tl-row"><span class="tl-label">Regular UX</span>${segBar(t.reg)}</div>
      <div class="tl-row"><span class="tl-label">AX</span>${segBar(t.ax)}</div>`;
  };

  const render = () => {
    const m = moments[idx];
    pills.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    const ux = data.uxLeft?.[Math.min(idx, (data.uxLeft?.length || 1) - 1)];
    uxText.textContent = ux?.text || "You work through the renewals board yourself.";
    uxStep.textContent = String(m.uxStep || idx + 1);
    mountUxPipeline(uxHost);
    mountAxDemo(axHost, m.demo);
    renderTimeline();
  };

  root.querySelector("[data-next]")?.addEventListener("click", () => {
    stopPlay();
    idx = Math.min(moments.length - 1, idx + 1);
    render();
  });
  root.querySelector("[data-back]")?.addEventListener("click", () => {
    stopPlay();
    idx = Math.max(0, idx - 1);
    render();
  });
  root.querySelector("[data-restart]")?.addEventListener("click", () => {
    stopPlay();
    idx = 0;
    render();
  });
  pills.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    stopPlay();
    idx = Number(b.dataset.i);
    render();
  });
  function stopPlay() {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
  }
  root.querySelector("[data-play]")?.addEventListener("click", () => {
    stopPlay();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    playTimer = setInterval(() => {
      if (idx >= moments.length - 1) {
        stopPlay();
        return;
      }
      idx += 1;
      render();
    }, 2500);
  });

  render();
}