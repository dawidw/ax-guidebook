import { renderPartList } from "../components/callouts.js";
import { initStateSwitcher, renderStateList } from "../components/state-switcher.js";
import { initCopyDeck, renderCopyList } from "../components/copy-deck.js";
import { renderContrastText } from "../components/contrast.js";
import { initExpanders } from "../components/expander.js";

function readJson(id) {
  const el = document.getElementById(id);
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function parseContrastLines(panel) {
  if (!panel) return { do: [], dont: [] };
  const text = panel.textContent || "";
  const lists = [...panel.querySelectorAll("ul li")].map((li) => li.textContent.trim());
  const dontIdx = text.toLowerCase().indexOf("don't");
  if (dontIdx === -1) return { do: lists, dont: [] };
  const doPart = panel.querySelector(".contrast-text-block[data-contrast-text='Do']");
  const dontPart = panel.querySelector(".contrast-text-block[data-contrast-text=\"Don't\"]");
  if (doPart || dontPart) {
    return {
      do: [...(doPart?.querySelectorAll("li") || [])].map((li) => li.textContent.trim()),
      dont: [...(dontPart?.querySelectorAll("li") || [])].map((li) => li.textContent.trim()),
    };
  }
  return { do: lists, dont: [] };
}

function wireInspectorTabs(inspector) {
  const tabs = [...inspector.querySelectorAll(".inspector-tabs [role=tab]")];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t, i) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        if (panels[i]) panels[i].hidden = !on;
      });
    });
  });
}

function wireAnatomySelection(listPanel) {
  const items = [...listPanel.querySelectorAll(".inspector-item")];
  if (!items.length) return;
  const activate = (btn) => {
    items.forEach((b) => b.classList.toggle("is-active", b === btn));
  };
  activate(items[0]);
  listPanel.addEventListener("click", (e) => {
    const btn = e.target.closest(".inspector-item");
    if (btn) activate(btn);
  });
}

function renderContrastFromMeta(panel, meta) {
  if (!panel || !meta?.contrast) return;
  renderContrastText(panel, meta.contrast.do || [], meta.contrast.dont || []);
}

function applyDemoMeta(demoId, metaByDemo, inspector) {
  const meta = metaByDemo[demoId] || {};
  const anatomyPanel = inspector.querySelector("#panel-anatomy");
  const statesPanel = inspector.querySelector("#panel-states");
  const copyPanel = inspector.querySelector("#panel-copy");
  const contrastPanel = inspector.querySelector("#panel-contrast");

  if (meta.parts?.length) {
    renderPartList(anatomyPanel, meta.parts);
    wireAnatomySelection(anatomyPanel);
  } else {
    anatomyPanel.innerHTML = "<p class=\"pattern-more-note\">No anatomy data for this demo yet.</p>";
  }

  if (meta.states?.length) renderStateList(statesPanel, meta.states);
  else statesPanel.innerHTML = "";

  if (meta.copy?.length) renderCopyList(copyPanel, meta.copy);
  else copyPanel.innerHTML = "";

  if (meta.contrast) {
    renderContrastFromMeta(contrastPanel, meta);
  } else if (contrastPanel) {
    const { do: doLines, dont: dontLines } = parseContrastLines(contrastPanel);
    if (doLines.length || dontLines.length) {
      renderContrastText(contrastPanel, doLines, dontLines);
    } else {
      contrastPanel.innerHTML = "";
    }
  }
}

function initPatternInspector() {
  const inspector = document.querySelector("[data-inspector]");
  if (!inspector) return;

  wireInspectorTabs(inspector);
  initExpanders(document);

  const metaByDemo = readJson("demo-meta");
  const demoCaptions = readJson("demo-captions");
  const captionEl = document.querySelector("[data-demo-caption]");
  const segmented = document.querySelector(".demo-segmented");
  const hosts = [...document.querySelectorAll("[data-stage-host]")];

  const selectDemo = (demoId) => {
    hosts.forEach((h) => {
      h.hidden = h.dataset.demoId !== demoId;
    });
    segmented?.querySelectorAll("[data-demo-tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", tab.dataset.demoTab === demoId ? "true" : "false");
    });
    if (captionEl) {
      const cap = demoCaptions[demoId] || `Demo ${demoId.toUpperCase()}`;
      captionEl.textContent = `${cap} · Kettlewick`;
    }
    applyDemoMeta(demoId, metaByDemo, inspector);
  };

  const initial =
    hosts.find((h) => !h.hidden)?.dataset.demoId ||
    segmented?.querySelector('[aria-selected="true"]')?.dataset.demoTab ||
    hosts[0]?.dataset.demoId;

  if (initial) selectDemo(initial);

  segmented?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-demo-tab]");
    if (!tab) return;
    selectDemo(tab.dataset.demoTab);
  });

  try {
    const slug = location.pathname.split("/").filter(Boolean).pop();
    if (slug) {
      const key = "ax-workflow-visited";
      const visited = JSON.parse(localStorage.getItem(key) || "[]");
      if (!visited.includes(slug)) {
        visited.push(slug);
        localStorage.setItem(key, JSON.stringify(visited));
      }
      document.querySelectorAll(".workflow-ticks a").forEach((a) => {
        const href = a.getAttribute("href") || "";
        if (visited.some((s) => href.includes(s))) a.classList.add("is-visited");
      });
    }
  } catch {
    /* ignore */
  }
}

initPatternInspector();