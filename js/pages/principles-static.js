function initPrinciplesShell() {
  const shell = document.querySelector("[data-principles-shell]");
  if (!shell) return;
  shell.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-principle-id]");
    if (!btn) return;
    const id = btn.dataset.principleId;
    shell.querySelectorAll(".principle-row").forEach((row) => {
      row.classList.toggle("is-active", row === btn);
    });
    shell.querySelectorAll(".principle-detail").forEach((panel) => {
      panel.hidden = panel.id !== `principle-${id}`;
    });
  });
}

initPrinciplesShell();