import { mountDemo } from "../demos/registry.js";
import { initCallouts, renderPartList } from "../components/callouts.js";
import { initStateSwitcher, renderStateList } from "../components/state-switcher.js";
import { initCopyDeck, renderCopyList } from "../components/copy-deck.js";
import { renderContrastText, wireContrastToInspector } from "../components/contrast.js";
import { initExpanders } from "../components/expander.js";

function readDemoCaptions() {
  const el = document.getElementById("demo-captions");
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function readDemoMeta() {
  const el = document.getElementById("demo-meta");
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

function setInspectorTab(inspector, activeTab) {
  const tabs = [...inspector.querySelectorAll(".inspector-tabs [role=tab]")];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  tabs.forEach((tab, i) => {
    const on = tab === activeTab;
    tab.setAttribute("aria-selected", on ? "true" : "false");
    tab.tabIndex = on ? 0 : -1;
    if (panels[i]) panels[i].hidden = !on;
  });
}

function wireInspectorTabs(inspector) {
  const tabs = [...inspector.querySelectorAll(".inspector-tabs [role=tab]")];
  if (!tabs.length) return;
  setInspectorTab(inspector, tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]);
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setInspectorTab(inspector, tab));
  });
}

const STAGE_SCALE = 0.753;

function fitStageShell(host) {
  const shell = host?.querySelector(".stage-stage-shell");
  const wrap = host?.querySelector(".kw-stage-wrap.is-stage-scaled");
  if (!shell || !wrap) return;
  requestAnimationFrame(() => {
    const h = wrap.offsetHeight * STAGE_SCALE;
    shell.style.height = `${Math.ceil(h)}px`;
  });
}

function teardown(disposers) {
  disposers.forEach((fn) => {
    try {
      fn?.();
    } catch {
      /* ignore */
    }
  });
}

function wireDemo(demoId, meta, inspector, disposers) {
  const stage = document.querySelector(`[data-demo="${demoId}"]`);
  const host = stage?.closest("[data-stage-host]");
  if (!stage || !host) return null;

  const live = host.querySelector(".kw-demo-sr");
  const api = mountDemo(demoId, stage, { live, meta });
  if (!api && !stage.querySelector(".kw-app, .static-demo-placeholder")) {
    stage.innerHTML = '<p class="static-demo-placeholder">Demo in design</p>';
  }

  const anatomyPanel = inspector.querySelector("#panel-anatomy");
  const statesPanel = inspector.querySelector("#panel-states");
  const copyPanel = inspector.querySelector("#panel-copy");
  const contrastPanel = inspector.querySelector("#panel-contrast");

  if (meta?.parts?.length) renderPartList(anatomyPanel, meta.parts);
  if (meta?.states?.length) renderStateList(statesPanel, meta.states);
  if (meta?.copy?.length) renderCopyList(copyPanel, meta.copy);

  const overlay = host.querySelector("[data-pin-overlay]");
  disposers.push(initCallouts({ stage, overlay, listPanel: anatomyPanel, parts: meta?.parts || api?.parts || [] }));
  disposers.push(initStateSwitcher({ panel: statesPanel, api }));
  disposers.push(initCopyDeck({ panel: copyPanel, stage }));

  if (contrastPanel && !contrastPanel.querySelector(".contrast-text")) {
    const { do: doLines, dont: dontLines } = parseContrastLines(contrastPanel);
    renderContrastText(contrastPanel, doLines, dontLines);
  }

  disposers.push(wireContrastToInspector(contrastPanel, host, api));

  const scaledWrap = host.querySelector(".kw-stage-wrap.is-stage-scaled");
  fitStageShell(host);
  if (scaledWrap) {
    const ro = new ResizeObserver(() => fitStageShell(host));
    ro.observe(scaledWrap);
    disposers.push(() => ro.disconnect());
  }

  return api;
}

export function initPatternPage() {
  const stageBand = document.querySelector("[data-ui-stage]");
  if (!stageBand) return;

  const metaByDemo = readDemoMeta();
  const inspector = document.querySelector("[data-inspector]");
  const captionEl = document.querySelector("[data-demo-caption]");
  const demoCaptions = readDemoCaptions();
  initExpanders(document);
  if (inspector) wireInspectorTabs(inspector);

  let disposers = [];
  let activeId = null;

  const panels = [...document.querySelectorAll("[data-demo]")];
  const segmented = document.querySelector(".demo-segmented");

  const selectDemo = (demoId) => {
    teardown(disposers);
    disposers = [];
    panels.forEach((p) => {
      const on = p.dataset.demo === demoId;
      p.hidden = !on;
      p.closest("[data-stage-host]")?.toggleAttribute("hidden", !on);
    });
    segmented?.querySelectorAll("[data-demo-tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", tab.dataset.demoTab === demoId ? "true" : "false");
    });
    if (captionEl) {
      const cap = demoCaptions[demoId] || `Demo ${demoId.toUpperCase()}`;
      captionEl.textContent = `${cap} · Kettlewick`;
    }
    activeId = demoId;
    wireDemo(demoId, metaByDemo[demoId], inspector, disposers);
  };

  const initial =
    panels.find((p) => !p.hidden)?.dataset.demo ||
    segmented?.querySelector('[aria-selected="true"]')?.dataset.demoTab ||
    panels[0]?.dataset.demo;

  if (initial) selectDemo(initial);

  segmented?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-demo-tab]");
    if (!tab) return;
    selectDemo(tab.dataset.demoTab);
  });

  const pendingHash = document.documentElement.dataset.pendingDemoHash;
  if (pendingHash?.startsWith("#demo-")) {
    const id = pendingHash.replace("#demo-", "");
    if (panels.some((p) => p.dataset.demo === id)) {
      selectDemo(id);
      document.getElementById(`demo-${id}`)?.scrollIntoView({ behavior: "smooth" });
    }
    delete document.documentElement.dataset.pendingDemoHash;
  }
}

initPatternPage();