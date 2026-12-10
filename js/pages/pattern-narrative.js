import { mountDemo } from "../demos/registry.js";
import { initCallouts, renderPartList } from "../components/callouts.js";
import { initStateSwitcher, renderStateList } from "../components/state-switcher.js";
import { initCopyDeck, renderCopyList } from "../components/copy-deck.js";
import { initExpanders } from "../components/expander.js";

function readDemoMeta() {
  const el = document.getElementById("demo-meta") || document.getElementById("full-demos-meta");
  if (!el) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

function fitNaturalStageShell(host) {
  const shell = host?.querySelector(".stage-stage-shell");
  const stage = host?.querySelector(".kw-stage");
  if (!shell || !stage) return;
  requestAnimationFrame(() => {
    const h = stage.offsetHeight;
    shell.style.height = h ? `${Math.ceil(h)}px` : "auto";
  });
}

function wireNarrativeDemo(host, metaByDemo, apis, disposers) {
  const demoId = host.dataset.narrativeDemo;
  const stage = host.querySelector(`[data-demo="${demoId}"]`);
  if (!stage) return;

  const live = host.querySelector(".kw-demo-sr");
  const meta = metaByDemo[demoId];
  const api = mountDemo(demoId, stage, { live, meta });
  apis[demoId] = api;
  if (!api && !stage.querySelector(".kw-app, .static-demo-placeholder")) {
    stage.innerHTML = '<p class="static-demo-placeholder">Demo in design</p>';
  }

  const block = host.closest(".pattern-narrative-demo-block");
  const ro = new ResizeObserver(() => fitNaturalStageShell(host));
  ro.observe(stage);
  fitNaturalStageShell(host);
  disposers.push(() => ro.disconnect());

  if (host.dataset.narrativeFrame === "pins" && meta?.parts?.length) {
    const legend = block?.querySelector("[data-pin-legend]");
    const overlay = host.querySelector("[data-pin-overlay]");
    if (legend && overlay) {
      renderPartList(legend, meta.parts);
      disposers.push(
        initCallouts({ stage, overlay, listPanel: legend, parts: meta.parts || api?.parts || [] })
      );
    }
  }
}

function wireInspectorBlock(block, metaByDemo, apis, disposers) {
  const demoId = block.dataset.inspectorDemo;
  const panelKind = block.dataset.inspectorPanel;
  const meta = metaByDemo[demoId];
  const panel = block.querySelector("[data-part-list], [data-state-panel], [data-copy-panel]");
  if (!panel || !meta) return;

  const stageRoot = document.querySelector(`[data-narrative-demo="${demoId}"]`);
  const stage = stageRoot?.querySelector(`[data-demo="${demoId}"]`);
  const api = apis[demoId];

  if (panelKind === "anatomy" && meta.parts?.length) {
    renderPartList(panel, meta.parts);
    const overlay = stageRoot?.querySelector("[data-pin-overlay]");
    if (stage && overlay && stageRoot?.dataset.narrativeFrame !== "pins") {
      disposers.push(
        initCallouts({ stage, overlay, listPanel: panel, parts: meta.parts || api?.parts || [] })
      );
    }
  } else if (panelKind === "states" && meta.states?.length) {
    renderStateList(panel, meta.states);
    disposers.push(initStateSwitcher({ panel, api }));
  } else if (panelKind === "copy" && meta.copy?.length) {
    renderCopyList(panel, meta.copy);
    if (stage) disposers.push(initCopyDeck({ panel, stage }));
  }
}

function wireDayRail(page) {
  const beats = [...page.querySelectorAll("[data-beat-id]")];
  const links = [...page.querySelectorAll("[data-rail-beat]")];
  if (!beats.length || !links.length) return;

  const sync = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let active = beats[0]?.dataset.beatId;
    for (const b of beats) {
      if (b.offsetTop <= y) active = b.dataset.beatId;
    }
    links.forEach((a) => {
      a.classList.toggle("is-active", a.dataset.railBeat === active);
    });
  };
  window.addEventListener("scroll", sync, { passive: true });
  sync();
}

export function initPatternNarrativePage(root = document) {
  const page = root.querySelector(".pattern-narrative-page, .pattern-narrative-full");
  if (!page) return;

  const metaByDemo = readDemoMeta();
  initExpanders(root);

  const disposers = [];
  const apis = {};

  page.querySelectorAll("[data-narrative-demo]").forEach((host) => {
    wireNarrativeDemo(host, metaByDemo, apis, disposers);
  });

  page.querySelectorAll("[data-narrative-inspector]").forEach((block) => {
    wireInspectorBlock(block, metaByDemo, apis, disposers);
  });

  wireDayRail(page);

  const pendingHash = document.documentElement.dataset.pendingDemoHash;
  if (pendingHash?.startsWith("#demo-")) {
    const id = pendingHash.replace("#demo-", "");
    document.getElementById(`demo-${id}`)?.scrollIntoView({ behavior: "smooth" });
    delete document.documentElement.dataset.pendingDemoHash;
  }
}

initPatternNarrativePage();