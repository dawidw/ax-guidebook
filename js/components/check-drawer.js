import { initAxCovers } from "./ax-cover.js";

let escapeHandler = null;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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
  const question = item.drawerQuestion || item.text;
  const explanation = item.explanation || "";
  const href = `${basePath}${item.patternPath || `patterns/${item.pattern}/`}`;
  const linkLabel = item.patternLinkLabel || "Open pattern";
  const coverHtml = item.coverBase
    ? `<div class="check-drawer-cover">
        <span class="ax-cover-host" data-ax-cover-base="${escapeHtml(item.coverBase)}" data-ax-cover-size="card" data-ax-cover-animate></span>
      </div>`
    : "";

  drawer.hidden = false;
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", question);
  drawer.innerHTML = `
    <div class="check-drawer-inner">
      <header class="check-drawer-head">
        <h2 class="check-drawer-title">${escapeHtml(question)}</h2>
        <button type="button" class="check-drawer-close" aria-label="Close">×</button>
      </header>
      <p class="check-drawer-expl">${escapeHtml(explanation)}</p>
      ${coverHtml}
      <a class="check-drawer-pattern link-arrow" href="${escapeHtml(href)}">${escapeHtml(linkLabel)}</a>
    </div>`;

  initAxCovers(drawer);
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