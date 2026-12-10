import { SYSTEMS } from "./systems.js";
import { PATTERNS } from "./patterns.js";
import { initReplay } from "./replay.js";

function renderSystemsTable() {
  const tbody = document.querySelector("#systems-body");
  const mobile = document.querySelector("#systems-mobile");
  if (!tbody) return;

  tbody.innerHTML = SYSTEMS.map(
    (s) => `<tr data-deep="${s.deep}" data-components="${s.hasComponents}" data-mcp="${s.hasMcp}" data-llms="${s.hasLlms}" data-docs="${s.hasMcp || s.hasLlms}">
      <th scope="row"><a href="${s.url}" rel="noopener noreferrer">${s.name}</a></th>
      <td>${s.owner}</td>
      <td>${s.patterns}</td>
      <td>${s.components}</td>
      <td>${s.docs}</td>
    </tr>`
  ).join("");

  if (mobile) {
    const layers = [
      { key: "patterns", label: "Agent patterns", col: 2 },
      { key: "components", label: "AI components", col: 3 },
      { key: "docs", label: "Docs for coding agents", col: 4 },
    ];
    const fieldFor = (s, key) =>
      key === "patterns" ? s.patterns : key === "components" ? s.components : s.docs;
    mobile.innerHTML = layers
      .map(
        (layer) => `<div class="systems-mobile-panel" data-layer="${layer.key}" hidden>
        ${SYSTEMS.map(
          (s) => `<article style="padding:16px 0;border-bottom:1px solid var(--line)">
          <h3 style="margin:0 0 6px;font-size:16px"><a href="${s.url}" rel="noopener noreferrer">${s.name}</a></h3>
          <p style="margin:0 0 4px;font-size:12px;color:var(--text-secondary)">${s.owner}</p>
          <p style="margin:0;font-size:14px;color:var(--text-muted)">${fieldFor(s, layer.key)}</p>
        </article>`
        ).join("")}
      </div>`
      )
      .join("");
  }
}

function bindFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const rows = () => document.querySelectorAll("#systems-body tr");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const f = btn.dataset.filter;
      rows().forEach((row) => {
        let show = true;
        if (f === "deep") show = row.dataset.deep === "true";
        else if (f === "components") show = row.dataset.components === "true";
        else if (f === "mcp") show = row.dataset.mcp === "true";
        else if (f === "llms") show = row.dataset.llms === "true";
        else if (f === "docs") show = row.dataset.docs === "true";
        row.hidden = !show;
      });
    });
  });

  const tabs = document.querySelectorAll(".mobile-tab");
  const panels = document.querySelectorAll(".systems-mobile-panel");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-pressed", "false"));
      tab.setAttribute("aria-pressed", "true");
      const layer = tab.dataset.layer;
      panels.forEach((p) => {
        p.hidden = p.dataset.layer !== layer;
      });
    });
  });
  if (tabs[0]) tabs[0].click();
}

function renderPatterns() {
  const grid = document.getElementById("pattern-grid");
  if (!grid) return;

  grid.innerHTML = PATTERNS.map((p) => {
    const badge =
      p.status === "proposal"
        ? '<span class="badge proposal">Proposal</span>'
        : p.status === "partial"
          ? '<span class="badge">Partial</span>'
          : '<span class="badge">In systems</span>';
    const sources = p.systems
      .map((s) => `<a href="${s.url}" rel="noopener noreferrer">${s.name}</a>`)
      .join(", ");
    return `<article class="pattern-card" id="pattern-${p.id}">
      <img src="${p.figure}" alt="" loading="lazy" width="320" height="160" />
      ${badge}
      <h3>${p.name}</h3>
      <dl>
        <dt>Definition</dt><dd>${p.definition}</dd>
        <dt>Do</dt><dd>${p.do}</dd>
        <dt>Don't</dt><dd>${p.dont}</dd>
      </dl>
      <p class="pattern-sources">${sources}</p>
    </article>`;
  }).join("");
}

renderSystemsTable();
renderPatterns();
bindFilters();
initReplay();