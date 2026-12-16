import { mountDemo } from "../demos/registry.js";

let escapeHandler = null;
let activeApi = null;
let activeStage = null;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clearPartHighlight(stage) {
  stage?.querySelectorAll("[data-part]").forEach((el) => {
    el.classList.remove("is-check-highlight");
  });
}

function highlightPart(stage, partId) {
  if (!stage || !partId) return;
  clearPartHighlight(stage);
  const target = stage.querySelector(`[data-part="${partId}"]`);
  target?.classList.add("is-check-highlight");
  target?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function destroyDemo() {
  if (activeApi?.destroy) {
    try {
      activeApi.destroy();
    } catch {
      /* ignore */
    }
  }
  activeApi = null;
  activeStage = null;
}

export function closeCheckDrawer(drawer) {
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.querySelector(".checklist-page")?.classList.remove("check-drawer-open");
  drawer.innerHTML = "";
  destroyDemo();
  drawer.removeAttribute("role");
  drawer.removeAttribute("aria-modal");
  if (escapeHandler) {
    document.removeEventListener("keydown", escapeHandler);
    escapeHandler = null;
  }
}

export function openCheckDrawer(drawer, item, basePath, handlers = {}) {
  if (!drawer) return;
  const question = item.drawerQuestion || item.text;
  const explanation = item.explanation || "";
  const href = `${basePath}${item.patternPath || `patterns/${item.pattern}/`}`;
  const patternLabel = item.patternTitle || item.patternLinkLabel || "Open pattern";
  const meta = item.demoMeta || {
    parts: item.parts || [],
    states: item.states || [],
    defaultState: item.state,
  };

  closeCheckDrawer(drawer);
  document.querySelector(".checklist-page")?.classList.add("check-drawer-open");
  drawer.hidden = false;
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", question);

  const cur = handlers.getAnswer?.() ?? "";
  const yesPressed = cur === "yes" ? "true" : "false";
  const noPressed = cur === "no" ? "true" : "false";

  drawer.innerHTML = `
    <div class="check-drawer-inner">
      <header class="check-drawer-head">
        <p class="check-drawer-kicker">${escapeHtml(item.group || "Checklist")}</p>
        <h2 class="check-drawer-title">${escapeHtml(question)}</h2>
        <button type="button" class="check-drawer-close" aria-label="Close">×</button>
      </header>
      <p class="check-drawer-expl">${escapeHtml(explanation)}</p>
      <div class="check-drawer-demo-wrap">
        <div class="check-drawer-demo-shell stage-stage-shell check-drawer-stage-shell">
          <div class="kw-stage-wrap is-stage-natural">
            <div class="demo-stage kw-stage kw-size-wide" data-check-drawer-demo></div>
          </div>
        </div>
      </div>
      <div class="check-drawer-actions">
        <div class="checklist-yesno v2-segmented check-drawer-yesno" role="group" aria-label="Your answer">
          <button type="button" data-drawer-answer="yes" aria-pressed="${yesPressed}">Yes</button>
          <button type="button" data-drawer-answer="no" aria-pressed="${noPressed}">No</button>
        </div>
        <button type="button" class="v2-btn check-drawer-next" data-drawer-next ${handlers.hasNext ? "" : "hidden"}>Next question</button>
        <a class="v2-btn v2-btn-primary check-drawer-pattern" href="${escapeHtml(href)}">${escapeHtml(patternLabel)}</a>
      </div>
    </div>`;

  const stage = drawer.querySelector("[data-check-drawer-demo]");
  if (item.demo && stage) {
    activeStage = stage;
    activeApi = mountDemo(item.demo, stage, { meta });
    if (item.state && activeApi?.setState) {
      activeApi.setState(item.state);
    }
    requestAnimationFrame(() => {
      highlightPart(stage, item.part);
    });
  }

  drawer.querySelector(".check-drawer-close")?.addEventListener("click", () => closeCheckDrawer(drawer));
  drawer.querySelectorAll("[data-drawer-answer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.drawerAnswer;
      drawer.querySelectorAll("[data-drawer-answer]").forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      handlers.onAnswer?.(val);
    });
  });
  drawer.querySelector("[data-drawer-next]")?.addEventListener("click", () => handlers.onNext?.());

  escapeHandler = (e) => {
    if (e.key === "Escape") closeCheckDrawer(drawer);
  };
  document.addEventListener("keydown", escapeHandler);
  drawer.querySelector(".check-drawer-close")?.focus();
}

export function initCheckDrawerHost(drawer) {
  if (!drawer) return;
  drawer.hidden = true;
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) closeCheckDrawer(drawer);
  });
}