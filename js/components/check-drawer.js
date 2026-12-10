import { mountDemo } from "../demos/registry.js";

let escapeHandler = null;

function closeDrawer(drawer) {
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  drawer.innerHTML = "";
  drawer.removeAttribute("role");
  drawer.removeAttribute("aria-modal");
  if (escapeHandler) {
    document.removeEventListener("keydown", escapeHandler);
    escapeHandler = null;
  }
}

export function openCheckDrawer(drawer, item, basePath) {
  if (!drawer) return;
  drawer.hidden = false;
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", "Show me demo");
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
  drawer.querySelector(".check-drawer-close")?.addEventListener("click", () => closeDrawer(drawer));

  escapeHandler = (e) => {
    if (e.key === "Escape") closeDrawer(drawer);
  };
  document.addEventListener("keydown", escapeHandler);
  drawer.querySelector(".check-drawer-close")?.focus();
}

export function initCheckDrawerHost(drawer) {
  if (!drawer) return;
  drawer.hidden = true;
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) closeDrawer(drawer);
  });
}