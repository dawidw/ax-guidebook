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

export function initials(name) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function agentHex(size = 16) {
  return `<span class="kw-agent-hex" aria-hidden="true"><svg viewBox="0 0 16 16" width="${size}" height="${size}"><polygon points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></span>`;
}

export function avatarPerson(name, size = "md") {
  return `<span class="kw-avatar kw-avatar-${size}" title="${name}">${initials(name)}</span>`;
}

export function avatarAgent(size = "md") {
  return `<span class="kw-avatar kw-avatar-agent kw-avatar-${size}" aria-hidden="true">${agentHex(14)}</span>`;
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
  const meta = STATES.find((s) => s.id === stateId) || { person: false, label: stateId };
  const person = meta.person;
  const text = label || meta.label;
  const g = GLYPHS[stateId] || GLYPHS.working;
  return `<span class="kw-state${person ? " is-person" : ""}"><svg viewBox="0 0 14 14" aria-hidden="true">${g}</svg><span>${text}</span></span>`;
}

export function stageChip(label) {
  return `<span class="kw-stage-chip">${label}</span>`;
}

export function dealCard({ company, value, stage, status, mono, agentNote }) {
  return `<article class="kw-deal-card">
    <span class="kw-deal-monogram">${mono}</span>
    <div class="kw-deal-body">
      <p class="kw-deal-name">${company}</p>
      <p class="kw-deal-meta"><span class="kw-deal-value">${value}</span> · Ren 15 Jan · ${stageChip(stage)}</p>
      ${agentNote ? `<p class="kw-deal-agent">${agentHex(12)} ${agentNote}</p>` : ""}
      ${status ? `<p class="kw-deal-status">${status}</p>` : ""}
    </div>
    <span class="kw-deal-owner">${avatarPerson("Ana Kim", "sm")}</span>
  </article>`;
}

export function pipelineKanban(cards) {
  const cols = [
    { name: "Upcoming", items: cards?.upcoming || [] },
    { name: "Contacted", items: cards?.contacted || [] },
    { name: "Negotiating", items: cards?.negotiating || [] },
  ];
  return `<div class="kw-pipeline" aria-hidden="true">${cols
    .map(
      (c) => `<div class="kw-pipeline-col"><span class="kw-pipeline-label">${c.name}</span>${c.items.join("")}</div>`
    )
    .join("")}</div>`;
}

export function shell(inner, opts = {}) {
  const screenTitle = opts.screen || opts.title || "Pipeline";
  if (opts.compact) {
    return `<div class="kw-app-canvas"><div class="kw-window">
    <div class="kw-window-bar" aria-hidden="true"><span></span><span></span><span></span><span class="kw-window-title">Kettlewick</span></div>
    <div class="kw-shell kw-shell-compact">
      <div class="kw-main kw-main-only">
        <header class="kw-topbar kw-topbar-compact">
          <h3 class="kw-screen-title">${screenTitle}</h3>
        </header>
        <div class="kw-main-body">${inner}</div>
      </div>
    </div>
  </div></div>`;
  }
  const agentsActive = opts.screen === "Agents" || opts.screen === "Session" || opts.screen === "Agents session";
  const nav = [
    ["Home", false],
    ["Pipeline", screenTitle === "Pipeline"],
    ["Contacts", screenTitle.includes("Quarry") || screenTitle === "Deal detail"],
    ["Inbox", screenTitle === "Review" || screenTitle === "Activity"],
    ["Agents", agentsActive],
  ];
  const navHtml = nav
    .map(([label, on]) => `<span class="kw-nav-item${on ? " is-active" : ""}">${label}</span>`)
    .join("");
  return `<div class="kw-app-canvas"><div class="kw-window">
    <div class="kw-window-bar" aria-hidden="true"><span></span><span></span><span></span><span class="kw-window-title">Kettlewick</span></div>
    <div class="kw-shell">
      <aside class="kw-side">
        <div class="kw-wordmark">Kettlewick</div>
        <nav class="kw-nav">${navHtml}</nav>
        <p class="kw-side-foot">Fernlight · 380 accounts</p>
      </aside>
      <div class="kw-main">
        <header class="kw-topbar">
          <div class="kw-topbar-left">
            <h3 class="kw-screen-title">${screenTitle}</h3>
            <p class="kw-topbar-sub"><span class="kw-topbar-meta">Thu 10 Dec · 14:02</span> ${avatarPerson("Ana Kim", "sm")}</p>
          </div>
          <div class="kw-topbar-actions">
            <span class="kw-presence kw-working-pill">${agentHex()}<span>3 working</span></span>
            <button type="button" class="kw-btn kw-btn-primary">Delegate</button>
          </div>
        </header>
        <div class="kw-main-body">${inner}</div>
      </div>
    </div>
  </div></div>`;
}

export function docsShell(inner) {
  return `<div class="kw-window kw-window-docs">
    <div class="kw-window-bar" aria-hidden="true"><span></span><span></span><span></span><span class="kw-window-title">Kettlewick DS</span></div>
    <div class="kw-docs-shell">${inner}</div>
  </div>`;
}

export function doDont(dontHtml, doHtml) {
  return `<div class="kw-compare" role="group" aria-label="Do and don't comparison">
    <div class="kw-compare-col kw-dont"><p class="kw-compare-label">Don't</p><div class="kw-compare-inner">${dontHtml}</div></div>
    <div class="kw-compare-col kw-do"><p class="kw-compare-label">Do</p><div class="kw-compare-inner">${doHtml}</div></div>
  </div>`;
}

export function mountDemoBlock(article, demoId, title, note, mountFn, { proposal = false } = {}) {
  const block = el("section", "kw-demo-block");
  block.id = `demo-${demoId}`;
  const h = el("h4", "kw-demo-title", title);
  h.id = `demo-${demoId}-title`;
  block.appendChild(h);
  if (proposal) {
    const badge = el("span", "kw-label-proposal", "Proposal");
    h.appendChild(document.createTextNode(" "));
    h.appendChild(badge);
  }
  if (note) block.appendChild(el("p", "kw-demo-note", note));

  const controls = el("div", "kw-demo-controls");
  const compactBtn = el("button", "kw-btn kw-btn-ghost", "Compact 358px");
  compactBtn.type = "button";
  compactBtn.setAttribute("aria-pressed", "false");
  controls.appendChild(compactBtn);
  block.appendChild(controls);

  const sr = el("p", "kw-demo-sr");
  block.appendChild(sr);
  const wrap = el("div", "kw-stage-wrap");
  const stage = el("div", "kw-stage kw-size-wide");
  stage.dataset.demoId = demoId;
  wrap.appendChild(stage);
  block.appendChild(wrap);
  const live = el("div", "kw-demo-sr");
  live.setAttribute("aria-live", "polite");
  block.appendChild(live);

  syncStageTheme(stage);

  let mountApi = null;
  const rerender = () => {
    syncStageTheme(stage);
    mountApi = mountFn(stage, {
      live,
      sr,
      compact: wrap.classList.contains("is-compact"),
      rerender,
    });
    if (mountApi?.describe) sr.textContent = mountApi.describe;
  };

  compactBtn.addEventListener("click", () => {
    const on = wrap.classList.toggle("is-compact");
    compactBtn.setAttribute("aria-pressed", on ? "true" : "false");
    rerender();
  });

  article.appendChild(block);
  rerender();
  return block;
}