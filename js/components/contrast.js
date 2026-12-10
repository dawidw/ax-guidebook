/** Don't | Do segmented control wired to demo variants. */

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

export function initContrastBar(bar, api) {
  if (!bar || !api?.variants) return () => {};

  const tabs = bar.querySelectorAll("[data-contrast-mode]");
  const stage = bar.closest("[data-stage-host]")?.querySelector(".demo-stage, .kw-stage");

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