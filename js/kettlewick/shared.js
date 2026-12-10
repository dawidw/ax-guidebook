/** Kettlewick shared UI for AX Guidebook demos */

export const STATES = [
  { id: "queued", label: "Queued", person: false },
  { id: "planning", label: "Planning", person: false },
  { id: "waiting", label: "Waiting for approval", person: true },
  { id: "working", label: "Working", person: false },
  { id: "needs", label: "Needs input", person: true },
  { id: "paused", label: "Paused", person: true },
  { id: "review", label: "Ready for review", person: true },
  { id: "completed", label: "Completed", person: false },
  { id: "failed", label: "Failed", person: true },
  { id: "stopped", label: "Stopped", person: false },
  { id: "reverted", label: "Reverted", person: false },
];

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function pageTheme() {
  const dt = document.documentElement.dataset.theme;
  if (dt === "light" || dt === "dark") return dt;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function syncStageTheme(stage) {
  const apply = () => {
    stage.classList.toggle("kw-light", pageTheme() === "light");
    stage.classList.toggle("kw-dark", pageTheme() === "dark");
  };
  apply();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", apply);
  new MutationObserver(apply).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

export function el(tag, className, html) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (html !== undefined) n.innerHTML = html;
  return n;
}

export function agentHex(size = 16) {
  return `<span class="kw-agent-hex" style="width:${size}px;height:${size}px" aria-hidden="true"><svg viewBox="0 0 16 16" width="${size}" height="${size}"><polygon points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></span>`;
}

const GLYPHS = {
  queued: '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/>',
  planning:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="7" y1="7" x2="10" y2="4" stroke="currentColor" stroke-width="1.5"/>',
  waiting:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 1.5 A5.5 5.5 0 0 1 7 12.5" fill="currentColor"/>',
  working:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  needs: '<circle cx="7" cy="7" r="3" fill="currentColor"/>',
  paused:
    '<rect x="4" y="4" width="2.5" height="6" fill="currentColor"/><rect x="7.5" y="4" width="2.5" height="6" fill="currentColor"/>',
  review:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="7" r="1.8" fill="currentColor"/>',
  completed:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 7 L6.5 9 L10 5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  failed:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5" stroke="currentColor" stroke-width="1.5"/>',
  stopped: '<rect x="4.5" y="4.5" width="5" height="5" fill="currentColor"/>',
  reverted:
    '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 5 A3 3 0 1 0 8 8" fill="none" stroke="currentColor" stroke-width="1.3"/><polygon points="5,3 5,7 8,7" fill="currentColor"/>',
};

export function stateBadge(stateId, label) {
  const meta = STATES.find((s) => s.id === stateId) || { person: false };
  const person = meta.person;
  const text = label || meta.label || stateId;
  const g = GLYPHS[stateId] || GLYPHS.working;
  return `<span class="kw-state${person ? " is-person" : ""}"><svg viewBox="0 0 14 14" aria-hidden="true">${g}</svg><span>${text}</span></span>`;
}

export function shell(inner, { wide = true, sidebar = true, title = "Pipeline" } = {}) {
  if (!sidebar) {
    return `<div class="kw-shell-nosidebar kw-main">${inner}</div>`;
  }
  return `<div class="kw-shell${wide ? " kw-wide" : ""}">
    <aside class="kw-side" aria-hidden="true">
      <div class="kw-wordmark">Kettlewick</div>
      <span class="kw-nav-item is-active">Pipeline</span>
      <span class="kw-nav-item">Contacts</span>
      <span class="kw-nav-item">Inbox</span>
      <span class="kw-nav-item">Agents</span>
    </aside>
    <div class="kw-main">
      <div class="kw-topbar">
        <strong>${title}</strong>
        <div class="kw-row">
          ${agentHex()}<span class="kw-muted">3 working</span>
          <button type="button" class="kw-btn kw-btn-primary" data-kw-delegate>Delegate</button>
        </div>
      </div>
      ${inner}
    </div>
  </div>`;
}

export function mountDemoBlock(article, demoId, title, note, mountFn, { proposal = false } = {}) {
  const block = el("section", "kw-demo-block");
  block.id = `demo-${demoId}`;
  const h = el("h4", "kw-demo-title", title);
  h.id = `demo-${demoId}-title`;
  block.appendChild(h);
  if (proposal) {
    const lab = el("span", "label proposal", "Proposal");
    h.appendChild(document.createTextNode(" "));
    h.appendChild(lab);
  }
  if (note) {
    const p = el("p", "kw-demo-note", note);
    block.appendChild(p);
  }
  const sr = el("p", "kw-demo-sr");
  block.appendChild(sr);
  const wrap = el("div", "kw-stage-wrap");
  const stage = el("div", `kw-stage kw-wide`);
  stage.dataset.demoPoster = demoId;
  wrap.appendChild(stage);
  block.appendChild(wrap);
  const live = el("div", "kw-demo-sr");
  live.setAttribute("aria-live", "polite");
  block.appendChild(live);
  article.appendChild(block);
  syncStageTheme(stage);
  const api = mountFn(stage, { live, sr });
  if (api?.describe) sr.textContent = api.describe;
  return block;
}

export function posterOnly(stage, html) {
  stage.innerHTML = html;
  stage.dataset.poster = "1";
}