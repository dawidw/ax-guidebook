/**
 * What is AX — Four changes (Figma N2 ChangeScenes).
 */

const LEGEND_HTML = `<div class="tl-legend-chips" aria-label="Timeline legend">
  <span class="tl-chip tl-chip-you">you are working</span>
  <span class="tl-chip tl-chip-agent">the agent works</span>
  <span class="tl-chip tl-chip-person">a person is needed</span>
</div>`;

function segBar(segments, label) {
  const aria =
    label ||
    (segments || [])
      .map((s) => {
        const names = { you: "you working", agent: "agent working", person: "person needed", later: "later" };
        return names[s.k] || s.k;
      })
      .join(", ");
  return `<div class="tl-track" role="img" aria-label="${aria}">${(segments || [])
    .map((s) => `<span class="tl-seg tl-${s.k}" style="flex:${s.w}"></span>`)
    .join("")}</div>`;
}

function miniScene(changeId, mode) {
  const reg = mode === "reg";
  switch (changeId) {
    case "time":
      return reg
        ? `<div class="fc-mini fc-time-reg">
            <div class="fc-mini-flow"><span class="fc-tag fc-you">You</span><span class="fc-mini-arrow" aria-hidden="true">→</span><span class="fc-tag fc-you">You wait</span><span class="fc-mini-arrow" aria-hidden="true">→</span><span class="fc-tag fc-you">Result</span></div>
            <p class="fc-mini-note">One action, one moment on screen.</p>
          </div>`
        : `<div class="fc-mini fc-time-ax">
            <div class="fc-mini-flow"><span class="fc-tag fc-you">You brief</span><span class="fc-mini-gap" aria-hidden="true">···</span><span class="fc-tag fc-agent">Agent works</span><span class="fc-mini-gap" aria-hidden="true">···</span><span class="fc-tag fc-you">You return</span></div>
            <p class="fc-mini-note">Work continues while you are away.</p>
          </div>`;
    case "authorship":
      return reg
        ? `<div class="fc-mini fc-auth-reg">
            <div class="fc-doc"><span class="fc-doc-badge fc-you">You</span><span>Updated renewal stage</span></div>
            <p class="fc-mini-note">Every change traces back to you.</p>
          </div>`
        : `<div class="fc-mini fc-auth-ax">
            <div class="fc-doc"><span class="fc-doc-badge fc-agent">Docs agent</span><span>Updated renewal stage</span><span class="fc-doc-meta">on behalf of Ana</span></div>
            <p class="fc-mini-note">Authorship splits between person and agent.</p>
          </div>`;
    case "supervise":
      return reg
        ? `<div class="fc-mini fc-supervise-reg">
            <div class="fc-mini-flow"><span class="fc-tag fc-you">Click</span><span class="fc-mini-arrow" aria-hidden="true">→</span><span class="fc-tag fc-you">Click</span><span class="fc-mini-arrow" aria-hidden="true">→</span><span class="fc-tag fc-you">Click</span></div>
            <p class="fc-mini-note">You steer every step yourself.</p>
          </div>`
        : `<div class="fc-mini fc-supervise-ax">
            <div class="fc-mini-flow fc-wrap"><span class="fc-tag fc-you">Goal</span><span class="fc-tag fc-you">Approve plan</span><span class="fc-tag fc-agent">Agent runs</span><span class="fc-tag fc-person">Input</span><span class="fc-tag fc-you">Review</span></div>
            <p class="fc-mini-note">You supervise at a few checkpoints.</p>
          </div>`;
    case "errors":
      return reg
        ? `<div class="fc-mini fc-errors-reg">
            <div class="fc-binary"><span class="fc-tag fc-ok">Works</span><span class="fc-or">or</span><span class="fc-tag fc-fail">Error</span></div>
            <p class="fc-mini-note">Binary success or failure.</p>
          </div>`
        : `<div class="fc-mini fc-errors-ax">
            <div class="fc-binary"><span class="fc-tag fc-warn">Wrong outcome</span><span class="fc-tag fc-person">You decide</span><span class="fc-tag fc-agent">Retry</span></div>
            <p class="fc-mini-note">Recovery paths are ambiguous.</p>
          </div>`;
    default:
      return "";
  }
}

function timelineBlock(change, mode) {
  const bars = change.bars?.[mode] || change.bars?.ax || [{ k: "you", w: 1 }];
  const modeLabel = mode === "reg" ? "Regular UX" : "AX";
  return `<div class="wia-scene-timeline">
    <div class="tl-row"><span class="tl-label">${modeLabel}</span>${segBar(bars, `${modeLabel} timeline`)}</div>
  </div>`;
}

function markersBlock(change) {
  if (!change.markers) return "";
  return `<div class="wia-scene-markers">
    <span class="wia-scene-marker-left">${change.markers.left}</span>
    <span class="wia-scene-marker-right">${change.markers.right}</span>
  </div>`;
}

function copyBlock(change) {
  const body = `<p class="wia-scene-lead">${change.body}</p>`;
  const more = change.readMore
    ? `<details class="wia-read-more"><summary>Read more</summary><div class="wia-read-more-body"><p>${change.readMore}</p></div></details>`
    : "";
  return `<div class="wia-scene-copy">${body}${more}</div>`;
}

export function initFourChanges(section, changes) {
  if (!section || !changes?.length) return;

  const tabsEl = section.querySelector(".change-tabs");
  const panelEl = section.querySelector("[data-change-panel]");
  if (!tabsEl || !panelEl) return;

  let activeId = changes[0].id;
  let flowMode = "ax";

  const renderTabs = () => {
    tabsEl.innerHTML = changes
      .map(
        (c) =>
          `<button type="button" role="tab" id="fc-tab-${c.id}" data-id="${c.id}" aria-selected="${c.id === activeId ? "true" : "false"}">${c.tabLabel || c.id}</button>`
      )
      .join("");
  };

  const renderPanel = () => {
    const cur = changes.find((c) => c.id === activeId) || changes[0];
    panelEl.hidden = false;
    panelEl.innerHTML = `<div class="wia-scene-layout">
      <div class="wia-scene-visual">
        <div class="wia-mode-toggle v2-segmented-inset" role="tablist" aria-label="Compare Regular UX and AX">
          <button type="button" role="tab" data-flow="reg" aria-selected="${flowMode === "reg" ? "true" : "false"}">Regular UX</button>
          <button type="button" role="tab" data-flow="ax" aria-selected="${flowMode === "ax" ? "true" : "false"}">AX</button>
        </div>
        ${miniScene(cur.id, flowMode)}
        ${timelineBlock(cur, flowMode)}
        ${markersBlock(cur)}
        ${LEGEND_HTML}
      </div>
      ${copyBlock(cur)}
    </div>`;
    const tabBtn = tabsEl.querySelector(`[data-id="${activeId}"]`);
    if (tabBtn) panelEl.setAttribute("aria-labelledby", tabBtn.id);
  };

  const render = () => {
    renderTabs();
    renderPanel();
  };

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    activeId = btn.dataset.id;
    render();
  });

  panelEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-flow]");
    if (!btn) return;
    flowMode = btn.dataset.flow;
    renderPanel();
  });

  render();
}