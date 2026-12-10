import { initTwoFlows } from "../components/two-flows.js";
import { initFourChanges } from "../components/four-changes.js";

const data = JSON.parse(document.getElementById("what-is-ax-data")?.textContent || "{}");

const twoRoot = document.getElementById("two-flows-root") || document.querySelector("[data-two-flows]");
if (twoRoot) initTwoFlows(twoRoot, data);

const changeSection = document.querySelector("[data-change-tabs]");
if (changeSection && data.fourChanges?.length) {
  initFourChanges(changeSection, data.fourChanges);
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