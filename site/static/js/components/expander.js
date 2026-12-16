/** Page expanders + optional global full text mode. */

const FULL_KEY = "ax-fulltext";

export function initExpanders(root = document) {
  const details = [...root.querySelectorAll("details.ax-expander")];
  if (!details.length) return;

  const params = new URLSearchParams(location.search);
  const full = params.get("full") === "1" || localStorage.getItem(FULL_KEY) === "1";

  if (full) {
    details.forEach((d) => {
      d.open = true;
    });
  }

  const expandAll = document.querySelector("[data-expand-all]");
  expandAll?.addEventListener("click", () => {
    const anyClosed = details.some((d) => !d.open);
    details.forEach((d) => {
      d.open = anyClosed;
    });
    try {
      localStorage.setItem(FULL_KEY, anyClosed ? "1" : "0");
    } catch {
      /* ignore */
    }
  });
}