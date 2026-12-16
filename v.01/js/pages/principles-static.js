/** Principles page: in-page anchors only (card grid links to detail sections). */
function scrollToHash() {
  const id = location.hash.replace("#", "");
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

if (location.hash) {
  requestAnimationFrame(scrollToHash);
}
window.addEventListener("hashchange", scrollToHash);