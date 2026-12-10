import { mountDemo } from "../demos/registry.js";

export function openCheckDrawer(drawer, item, basePath) {
  drawer.hidden = false;
  drawer.innerHTML = `
    <div class="check-drawer-inner">
      <button type="button" class="check-drawer-close" aria-label="Close">×</button>
      <p class="check-drawer-q">${item.text}</p>
      <div class="kw-stage-wrap is-compact"><div class="kw-stage" data-drawer-stage></div></div>
      <a href="${basePath}patterns/${item.pattern}/">Open the full pattern</a>
    </div>`;
  const stage = drawer.querySelector("[data-drawer-stage]");
  const live = document.createElement("div");
  live.setAttribute("aria-live", "polite");
  stage.parentElement.appendChild(live);
  const api = mountDemo(item.demo, stage);
  if (api?.setState && item.state) {
    try {
      api.setState(item.state);
    } catch {}
  }
  drawer.querySelector(".check-drawer-close")?.addEventListener("click", () => {
    drawer.hidden = true;
  });
}

export function initCheckDrawerHost(drawer) {
  drawer?.addEventListener("click", (e) => {
    if (e.target === drawer) drawer.hidden = true;
  });
}