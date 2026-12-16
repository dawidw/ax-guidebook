import { mountDemo } from "../demos/registry.js";
import { initPatternNarrativePage } from "./pattern-narrative.js";
import { initCallouts, renderPartList } from "../components/callouts.js";
import { renderPatternContrastLists } from "../components/contrast.js";
import { initStateSwitcher, renderStateList } from "../components/state-switcher.js";

const ARTICLE_DEMOS = {
  "pattern-1-delegating-a-task": { primary: "d1" },
  "pattern-2-plan-and-scope": { primary: "d2" },
  "pattern-3-background-work-and-progress": { primary: "d3" },
  "pattern-4-asking-for-approval-the-approval-ladde": { primary: "d4", question: "d4b" },
  "pattern-5-handing-off-the-result-the-review-queu": { primary: "d5" },
  "pattern-6-undo-and-the-revert-log": { primary: "d6" },
  "pattern-7-errors-and-recovery": { primary: "d7" },
  "pattern-8-identity-presence-and-explainability": { primary: "d8" },
  "pattern-9-memory-and-context": { primary: "d9" },
  "pattern-10-many-agents-handoffs-and-conflicts": { primary: "d10a" },
  "pattern-11-your-design-system-read-by-agents": { primary: "d11" },
};

const ANATOMY_HIDE = {
  d4: [".kw-ladder-rung:not(.kw-rung-2)", ".kw-compare", ".kw-ladder-axis", ".kw-session-meta"],
};

function readDemosMeta() {
  const el = document.getElementById("full-demos-meta");
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function findGuideLabel(article, match) {
  return [...article.querySelectorAll("h4.guide-label")].find((h) =>
    h.textContent.toLowerCase().includes(match)
  );
}

function listItemsAfter(labelEl) {
  const ul = labelEl?.nextElementSibling;
  if (!ul || ul.tagName !== "UL") return [];
  return [...ul.querySelectorAll("li")].map((li) => li.textContent.trim()).filter(Boolean);
}

function removeBlock(labelEl) {
  if (!labelEl) return;
  let next = labelEl.nextElementSibling;
  while (next && next.tagName === "UL") {
    const rm = next;
    next = next.nextElementSibling;
    rm.remove();
  }
  labelEl.remove();
}

function dedupeOpening(article) {
  const open = article.querySelector(".pattern-opening");
  if (!open) return;
  const next = open.nextElementSibling;
  if (next?.tagName === "P" && next.textContent.trim() === open.textContent.trim()) {
    next.remove();
  }
}

export function wrapPatternHeads() {
  document.querySelectorAll("article.pattern").forEach((article) => {
    if (article.querySelector(".pattern-full-head")) return;
    const title = article.querySelector(".pattern-title");
    if (!title) return;
    const opening = article.querySelector(".pattern-opening");
    const head = document.createElement("div");
    head.className = "pattern-full-head";
    const copy = document.createElement("div");
    copy.className = "pattern-full-head-copy";
    copy.appendChild(title);
    if (opening) copy.appendChild(opening);
    const cover = document.createElement("div");
    cover.className = "pattern-full-cover";
    head.append(copy, cover);
    article.prepend(head);
    dedupeOpening(article);
  });
}

function focusAnatomyStage(stage, demoId) {
  ANATOMY_HIDE[demoId]?.forEach((sel) =>
    stage.querySelectorAll(sel).forEach((el) => el.setAttribute("hidden", ""))
  );
}

function enhanceAnatomy(article, demoId, meta, disposers) {
  const label = findGuideLabel(article, "anatomy");
  const list = label?.nextElementSibling;
  if (!label || !list?.classList.contains("guide-def-list")) return null;

  const block = document.createElement("div");
  block.className = "full-anatomy";
  block.innerHTML = `
    <div class="full-anatomy-stage">
      <div class="pin-overlay" data-pin-overlay aria-hidden="true"></div>
      <div class="kw-stage-wrap is-compact">
        <div class="kw-stage" data-full-demo></div>
      </div>
      <div class="kw-demo-sr" aria-live="polite"></div>
    </div>
    <div class="full-anatomy-list inspector-panel-body"></div>`;
  label.insertAdjacentElement("afterend", block);
  list.remove();

  const stage = block.querySelector("[data-full-demo]");
  const live = block.querySelector(".kw-demo-sr");
  const api = mountDemo(demoId, stage, { meta, live });
  focusAnatomyStage(stage, demoId);

  const parts = meta?.parts || api?.parts || [];
  const listPanel = block.querySelector(".full-anatomy-list");
  renderPartList(listPanel, parts);
  disposers.push(
    initCallouts({
      stage,
      overlay: block.querySelector("[data-pin-overlay]"),
      listPanel,
      parts,
    })
  );
  return api;
}

function enhanceStates(article, meta, api, disposers) {
  const label = findGuideLabel(article, "states");
  if (!label || !meta?.states?.length) return;
  const p = label.nextElementSibling;
  if (p?.tagName === "P") p.remove();
  const panel = document.createElement("div");
  panel.className = "full-states-panel inspector-panel-body";
  label.insertAdjacentElement("afterend", panel);
  renderStateList(panel, meta.states);
  if (api) disposers.push(initStateSwitcher({ panel, api }));
}

function enhanceContrast(article, doLines, dontLines) {
  const doLabel = findGuideLabel(article, "do");
  const dontLabel = [...article.querySelectorAll("h4.guide-label")].find((h) =>
    /don.t/i.test(h.textContent)
  );
  const doL = doLines.length ? doLines : listItemsAfter(doLabel);
  const dontL = dontLines.length ? dontLines : listItemsAfter(dontLabel);
  if (!doL.length && !dontL.length) return;
  const anchor = doLabel || dontLabel;
  const host = document.createElement("div");
  host.className = "full-contrast-panel";
  anchor.insertAdjacentElement("afterend", host);
  removeBlock(doLabel);
  removeBlock(dontLabel);
  renderPatternContrastLists(host, doL, dontL);
}

function enhanceQuestion(article, questionDemo, disposers) {
  const label = findGuideLabel(article, "asking questions");
  if (!label || !questionDemo) return;
  removeBlock(label);
  const block = document.createElement("div");
  block.className = "full-question-stage";
  block.innerHTML = `
    <h4 class="guide-label">Asking questions (in-flow input)</h4>
    <div class="kw-stage-wrap is-compact">
      <div class="kw-stage" data-full-question></div>
    </div>
    <div class="kw-demo-sr" aria-live="polite"></div>`;
  article.appendChild(block);
  const qStage = block.querySelector("[data-full-question]");
  const qLive = block.querySelector(".kw-demo-sr");
  mountDemo(questionDemo, qStage, { live: qLive });
}

function buildFullToc() {
  const list = document.querySelector("[data-full-toc]");
  const content = document.getElementById("full-guide-content");
  if (!list || !content) return;

  const items = [];
  content.querySelectorAll("section.chapter").forEach((section) => {
    const h2 = section.querySelector(":scope > h2");
    if (h2) items.push({ id: section.id, label: h2.textContent.trim(), depth: 0 });
    section.querySelectorAll(":scope > article.pattern").forEach((art) => {
      const t = art.querySelector(".pattern-title");
      if (t) items.push({ id: art.id, label: t.textContent.replace(/\s+/g, " ").trim(), depth: 1 });
    });
  });

  list.innerHTML = items
    .map(
      (it) =>
        `<li class="full-toc-depth-${it.depth}"><a href="#${it.id}" data-toc-href="${it.id}">${it.label}</a></li>`
    )
    .join("");

  const links = [...list.querySelectorAll("a[data-toc-href]")];
  const headings = items.map((it) => document.getElementById(it.id)).filter(Boolean);
  if (!headings.length || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      const top = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!top) return;
      const id = top.target.id;
      links.forEach((a) => a.setAttribute("aria-current", a.dataset.tocHref === id ? "true" : "false"));
    },
    { rootMargin: "-15% 0px -70% 0px", threshold: [0, 0.2, 0.4] }
  );
  headings.forEach((h) => io.observe(h));
}

export function initFullGuide() {
  if (!document.body.classList.contains("site-full-guide")) return () => {};

  wrapPatternHeads();

  const demosMeta = readDemosMeta();
  const disposers = [];

  document.querySelectorAll("article.pattern").forEach((article) => {
    if (article.querySelector(".pattern-narrative-full")) return;
    const cfg = ARTICLE_DEMOS[article.id];
    if (!cfg?.primary) return;
    const meta = demosMeta[cfg.primary] || {};
    const contrast = extractContrastFromArticle(article);
    const api = enhanceAnatomy(article, cfg.primary, meta, disposers);
    enhanceStates(article, meta, api, disposers);
    enhanceContrast(article, contrast.do, contrast.dont);
    if (cfg.question) enhanceQuestion(article, cfg.question, disposers);
  });

  buildFullToc();
  initPatternNarrativePage(document);

  return () => disposers.forEach((fn) => fn?.());
}

function extractContrastFromArticle(article) {
  const doLabel = findGuideLabel(article, "do");
  const dontLabel = [...article.querySelectorAll("h4.guide-label")].find((h) =>
    /don.t/i.test(h.textContent)
  );
  return {
    do: listItemsAfter(doLabel),
    dont: listItemsAfter(dontLabel),
  };
}