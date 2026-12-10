import { mountDemo } from "../demos/registry.js";
import { layoutKwScale } from "../kettlewick/scale.js";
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

function fitStageShell(host) {
  const shell = host?.querySelector(".stage-stage-shell");
  const wrap = host?.querySelector(".kw-stage-wrap.is-stage-scaled");
  if (!shell || !wrap) return;
  requestAnimationFrame(() => {
    shell.style.height = wrap.offsetHeight ? `${Math.ceil(wrap.offsetHeight)}px` : "auto";
  });
}

function wireNarrativeDemo(host, metaByDemo, apis) {
  const demoId = host.dataset.narrativeDemo;
  const stage = host.querySelector(`[data-demo="${demoId}"]`);
  if (!stage) return null;

  const live = host.querySelector(".kw-demo-sr");
  const api = mountDemo(demoId, stage, { live, meta: metaByDemo[demoId] });
  apis[demoId] = api;
  if (!api && !stage.querySelector(".kw-app, .static-demo-placeholder")) {
    stage.innerHTML = '<p class="static-demo-placeholder">Demo in design</p>';
  }

  const scaledWrap = host.querySelector(".kw-stage-wrap.is-stage-scaled");
  if (scaledWrap) {
    layoutKwScale(scaledWrap);
    const ro = new ResizeObserver(() => fitStageShell(host));
    ro.observe(scaledWrap);
    fitStageShell(host);
    return () => ro.disconnect();
  }
  fitStageShell(host);
  return null;
}

function wireInspectorBlock(block, metaByDemo, apis, disposers) {
  const demoId = block.dataset.inspectorDemo;
  const panelKind = block.dataset.inspectorPanel;
  const meta = metaByDemo[demoId];
  const panel = block.querySelector("[data-part-list], [data-state-panel], [data-copy-panel]");
  if (!panel || !meta) return;

  const stageRoot =
    document.querySelector(`.pattern-narrative-demo--sticky[data-narrative-demo="${demoId}"]`) ||
    document.querySelector(`[data-narrative-demo="${demoId}"]`);
  const stage = stageRoot?.querySelector(`[data-demo="${demoId}"]`);
  const api = apis[demoId];

  if (panelKind === "anatomy" && meta.parts?.length) {
    renderPartList(panel, meta.parts);
    const overlay = stageRoot?.querySelector("[data-pin-overlay]");
    if (stage && overlay) {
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

  const stickyHost = page.querySelector(".pattern-narrative-demo--sticky");
  const stickyDemoId = stickyHost?.dataset.narrativeDemo;

  page.querySelectorAll("[data-narrative-demo]").forEach((host) => {
    if (
      stickyDemoId &&
      host.dataset.narrativeDemo === stickyDemoId &&
      !host.classList.contains("pattern-narrative-demo--sticky")
    ) {
      return;
    }
    const td = wireNarrativeDemo(host, metaByDemo, apis);
    if (td) disposers.push(td);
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