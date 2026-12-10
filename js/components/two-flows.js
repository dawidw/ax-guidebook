import { mountDemo } from "../demos/registry.js";

export function initTwoFlows(root, data) {
  if (!root || !data) return;
  const moments = data.moments || [];
  let idx = 0;
  root.innerHTML = `
    <div class="two-flows-controls">
      <div class="moment-pills" role="tablist"></div>
      <div class="two-flows-buttons">
        <button type="button" class="kw-btn" data-back>Back</button>
        <button type="button" class="kw-btn kw-btn-person" data-next>Next moment</button>
        <button type="button" class="kw-btn" data-restart>Restart</button>
        <button type="button" class="kw-btn" data-play>Play</button>
      </div>
    </div>
    <div class="two-flows-grid">
      <div class="two-flows-pane"><h3>Regular UX: you steer</h3><p class="ux-left-text"></p><div class="ux-table" data-ux-left></div><p class="two-flows-step">You: step <span data-ux-step>1</span></p></div>
      <div class="two-flows-pane"><h3>AX: you delegate</h3><div class="ax-stage kw-stage-wrap is-compact" data-ax-stage></div></div>
    </div>
    <div class="two-flows-timeline">
      <p><span class="tl-label">Regular UX</span><span class="tl-bar tl-you" style="width:100%"></span></p>
      <p><span class="tl-label">AX</span><span class="tl-bar tl-mix" data-ax-bar></span></p>
      <p class="tl-legend">White: you are working. Gray: the agent works. Blue: a person is needed.</p>
    </div>`;

  const pills = root.querySelector(".moment-pills");
  moments.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = m.label;
    b.dataset.i = String(i);
    pills.appendChild(b);
  });

  const uxText = root.querySelector(".ux-left-text");
  const uxStep = root.querySelector("[data-ux-step]");
  const axStage = root.querySelector("[data-ax-stage]");
  let playTimer = null;

  const render = () => {
    const m = moments[idx];
    pills.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    const ux = data.uxLeft?.[Math.min(idx, (data.uxLeft?.length || 1) - 1)];
    uxText.textContent = ux?.text || "You work through the renewals board yourself.";
    uxStep.textContent = String(m.uxStep || idx + 1);
    axStage.innerHTML = `<div class="kw-stage" data-demo-stage></div><div class="kw-demo-sr" aria-live="polite"></div>`;
    const stage = axStage.querySelector("[data-demo-stage]");
    mountDemo(m.demo, stage);
    const person = ["needs", "review"].includes(m.id);
    const bar = root.querySelector("[data-ax-bar]");
    const pct = ((idx + 1) / moments.length) * 100;
    bar.style.width = `${pct}%`;
    bar.classList.toggle("has-person", person);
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