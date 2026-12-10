<<<<<<< HEAD
/** Don't | Do lists (all items visible, two cards). */
=======
/** Don't | Do lists for pattern inspector (all items visible). */
>>>>>>> origin/main

function decodeEntities(s) {
  const t = document.createElement("textarea");
  t.innerHTML = String(s);
  return t.value;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderPatternContrastLists(panel, doLines = [], dontLines = []) {
  if (!panel) return;
  const block = (label, lines, markerClass) => {
    if (!lines?.length) return "";
    return `<section class="inspector-contrast-block">
      <h3 class="inspector-contrast-heading">${label}</h3>
      <ul class="inspector-contrast-list ${markerClass}">${lines.map((l) => `<li>${escapeHtml(decodeEntities(l))}</li>`).join("")}</ul>
    </section>`;
  };
  panel.innerHTML = `<div class="inspector-contrast-stack">${block("Don't", dontLines, "is-dont")}${block("Do", doLines, "is-do")}</div>`;
}

/** @deprecated Use renderPatternContrastLists on pattern pages. */
export function renderContrastText(panel, doLines, dontLines) {
  if (!panel) return;
  const fmt = (lines, label) => {
    const visible = (lines || []).slice(0, 1);
    const rest = (lines || []).slice(1);
    return `
      <div class="contrast-text-block" data-contrast-text="${label}">
        <h5 class="contrast-text-heading">${label}</h5>
        <ul class="contrast-text-list">${visible.map((l) => `<li>${l}</li>`).join("")}</ul>
        ${
          rest.length
            ? `<details><summary>Show all</summary><ul class="contrast-text-list">${rest.map((l) => `<li>${l}</li>`).join("")}</ul></details>`
            : ""
        }
      </div>`;
  };
  panel.innerHTML = `<div class="contrast-text">${fmt(dontLines, "Don't")}${fmt(doLines, "Do")}</div>`;
}

export function initContrastBar(bar, api, stageHost) {
  if (!bar || !api?.variants) return () => {};

  const tabs = bar.querySelectorAll("[data-contrast-mode]");
  const host = stageHost || bar.closest("[data-stage-host]");
  const stage = host?.querySelector(".demo-stage, .kw-stage");

  const apply = (mode) => {
    tabs.forEach((t) => {
      const on = t.dataset.contrastMode === mode;
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (stage) stage.dataset.contrast = mode;
    if (mode === "dont" && api.variants.dont) api.variants.dont();
    else if (api.variants.do) api.variants.do();
  };

  bar.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-contrast-mode]");
    if (!tab) return;
    apply(tab.dataset.contrastMode);
  });

  apply("do");

  return () => {
    if (stage) delete stage.dataset.contrast;
  };
}

/** Do / Don't toggle lives in the inspector contrast tab (not under the stage). */
export function wireContrastToInspector(panel, stageHost, api) {
  if (!panel || !api?.variants) return () => {};

  let bar = panel.querySelector("[data-contrast-bar]");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "contrast-bar v2-segmented inspector-contrast-toggle";
    bar.setAttribute("data-contrast-bar", "");
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Do and don't comparison");
    bar.innerHTML = `<button type="button" role="tab" data-contrast-mode="dont" aria-selected="false">Don't</button><button type="button" role="tab" data-contrast-mode="do" aria-selected="true">Do</button>`;
    const body = panel.querySelector(".contrast-text");
    if (body) panel.insertBefore(bar, body);
    else panel.prepend(bar);
  }

  return initContrastBar(bar, api, stageHost);
}