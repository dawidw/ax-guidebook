import { SYSTEMS } from "../systems.js";

export function initMarketMatrix(root) {
  if (!root) return;
  const total = SYSTEMS.length;
  const deep = SYSTEMS.filter((s) => s.deep);
  const docs = SYSTEMS.filter((s) => s.hasMcp || s.hasLlms);
  const deepCount = deep.length;
  const docsCount = docs.length;

  root.innerHTML = `
    <div class="market-summary" aria-label="Summary of ${total} design systems checked">
      <motion.div class="market-summary-row">
        <p class="market-summary-metric"><span class="market-summary-num">${deepCount}</span><span class="market-summary-of">of ${total}</span></p>
        <p class="market-summary-label">go deep on agent patterns</p>
        <ul class="market-summary-names">${deep.map((s) => `<li>${s.name}</li>`).join("")}</ul>
      </motion.div>
      <motion.div class="market-summary-row">
        <p class="market-summary-metric"><span class="market-summary-num">${docsCount}</span><span class="market-summary-of">of ${total}</span></p>
        <p class="market-summary-label">give coding agents access to docs</p>
        <p class="market-summary-hint">MCP, llms.txt, or Markdown on the official site</p>
      </motion.div>
    </div>
    <div class="market-filters">
      <input type="search" class="kw-field" placeholder="Search systems" data-search />
      <button type="button" class="filter-btn" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="filter-btn" data-f="deep" aria-pressed="false">Deep patterns</button>
      <button type="button" class="filter-btn" data-f="docs" aria-pressed="false">Agent docs</button>
    </div>
    <div class="table-wrap"><table class="data-table market-table" data-sortable><thead><tr>
      <th scope="col" data-sort="name">System</th><th scope="col" data-sort="owner">Owner</th><th scope="col" data-sort="deep">Agent patterns</th><th scope="col" data-sort="docs">Docs for agents</th>
    </tr></thead><tbody data-rows></tbody></table></div>
    <p class="kw-muted">Checked ${total} systems on official sites, 10 December 2026.</p>`.replace(
    /motion\.div/g,
    "div"
  );

  const tbody = root.querySelector("[data-rows]");
  let sortKey = "name";
  let sortDir = 1;

  const renderRows = (filter) => {
    const list = [...SYSTEMS].filter((s) => {
      if (filter === "deep") return s.deep;
      if (filter === "docs") return s.hasMcp || s.hasLlms;
      return true;
    }).filter((s) => !root._q || s.name.toLowerCase().includes(root._q));
    list.sort((a, b) => {
      let av;
      let bv;
      if (sortKey === "name") {
        av = a.name;
        bv = b.name;
      } else if (sortKey === "owner") {
        av = a.owner;
        bv = b.owner;
      } else if (sortKey === "deep") {
        av = a.deep ? 1 : 0;
        bv = b.deep ? 1 : 0;
      } else {
        av = a.hasMcp || a.hasLlms ? 1 : 0;
        bv = b.hasMcp || b.hasLlms ? 1 : 0;
      }
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return 0;
    });
    tbody.innerHTML = list
      .map(
        (s) =>
          `<tr data-deep="${s.deep}" data-docs="${s.hasMcp || s.hasLlms}"><th scope="row"><a href="${s.url}" rel="noopener noreferrer">${s.name}</a></th><td>${s.owner}</td><td>${s.deep ? "Deep" : "Partial"}</td><td>${[s.hasMcp && "MCP", s.hasLlms && "llms.txt"].filter(Boolean).join(", ") || "none listed"}</td></tr>`
      )
      .join("");
  };
  renderRows("all");
  root.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      renderRows(btn.dataset.f);
    });
  });
  root.querySelector("[data-search]")?.addEventListener("input", (e) => {
    root._q = e.target.value.toLowerCase();
    const active = root.querySelector('.filter-btn[aria-pressed="true"]')?.dataset.f || "all";
    renderRows(active);
  });

  root.querySelectorAll("[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (sortKey === key) sortDir *= -1;
      else {
        sortKey = key;
        sortDir = 1;
      }
      const active = root.querySelector('.filter-btn[aria-pressed="true"]')?.dataset.f || "all";
      renderRows(active);
    });
  });
}