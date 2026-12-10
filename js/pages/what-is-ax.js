import { initTwoFlows } from "../components/two-flows.js";

const data = JSON.parse(document.getElementById("what-is-ax-data")?.textContent || "{}");

const twoRoot = document.getElementById("two-flows-root") || document.querySelector("[data-two-flows]");
if (twoRoot) initTwoFlows(twoRoot, data);

const changeSection = document.querySelector("[data-change-tabs]");
const changeTabs = changeSection?.querySelector(".change-tabs");
const changePanel = changeSection?.querySelector("[data-change-panel]");
const four = data.fourChanges || [];

function segBar(segments) {
  return `<div class="tl-track" role="img" aria-hidden="true">${(segments || [])
    .map((s) => `<span class="tl-seg tl-${s.k}" style="flex:${s.w}"></span>`)
    .join("")}</div>`;
}

function sceneBarMarkup(change, flowMode) {
  const bars = change.bars?.[flowMode] || change.bars?.ax || [{ k: "you", w: 1 }];
  const markers = change.markers;
  const markersHtml = markers
    ? `<div class="wia-scene-markers"><span>${markers.left}</span><span>${markers.right}</span></div>`
    : "";
  return `${segBar(bars)}${markersHtml}`;
}

if (changeTabs && changePanel && four.length) {
  let active = four[0].id;
  let flowMode = "ax";

  const render = () => {
    changeTabs.innerHTML = four
      .map(
        (c) =>
          `<button type="button" role="tab" data-id="${c.id}" aria-selected="${c.id === active ? "true" : "false"}">${c.tabLabel || c.title || c.id}</button>`
      )
      .join("");
    const cur = four.find((c) => c.id === active) || four[0];
    changePanel.hidden = false;
    changePanel.innerHTML = `
      <div class="wia-scene-layout">
        <div class="wia-scene-visual">
          <div class="wia-scene-toggle v2-segmented" role="tablist" aria-label="UX mode">
            <button type="button" role="tab" data-flow="reg" aria-selected="${flowMode === "reg" ? "true" : "false"}">Regular UX</button>
            <button type="button" role="tab" data-flow="ax" aria-selected="${flowMode === "ax" ? "true" : "false"}">AX</button>
          </div>
          ${sceneBarMarkup(cur, flowMode)}
        </div>
        <div class="wia-scene-copy">
          <p class="wia-scene-body">${cur.body}</p>
          ${cur.readMore ? `<details class="wia-read-more"><summary>Read more</summary><p>${cur.readMore}</p></details>` : ""}
        </div>
      </div>`;
  };

  changeTabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    active = b.dataset.id;
    render();
  });
  changePanel.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-flow]");
    if (!b) return;
    flowMode = b.dataset.flow;
    render();
  });
  render();
}

const readSection = document.querySelector("[data-how-to-read]");
const readTabs = readSection?.querySelector(".wia-read-tabs");
if (readTabs && readSection) {
  const setReadTab = (id) => {
    readTabs.querySelectorAll("[role=tab]").forEach((tab) => {
      const on = tab.dataset.readTab === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    readSection.querySelectorAll("[data-read-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.readPanel !== id;
    });
  };
  const initialRead =
    readTabs.querySelector('[aria-selected="true"]')?.dataset.readTab ||
    readTabs.querySelector("[data-read-tab]")?.dataset.readTab;
  if (initialRead) setReadTab(initialRead);
  readTabs.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-read-tab]");
    if (!tab) return;
    setReadTab(tab.dataset.readTab);
  });
}