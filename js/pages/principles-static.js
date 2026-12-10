function initPrinciplesShell() {
  const shell = document.querySelector("[data-principles-shell]");
  if (!shell) return;

  const activate = (id) => {
    shell.querySelectorAll(".principle-row").forEach((row) => {
      row.classList.toggle("is-active", row.dataset.principleId === id);
    });
    shell.querySelectorAll(".principle-detail").forEach((panel) => {
      panel.hidden = panel.id !== `principle-${id}`;
    });
  };

  shell.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-principle-id]");
    if (!btn) return;
    const id = btn.dataset.principleId;
    activate(id);
    history.replaceState(null, "", `#${id}`);
  });

  const hash = location.hash.replace("#", "");
  if (hash && shell.querySelector(`#principle-${hash}`)) {
    activate(hash);
  }
}

initPrinciplesShell();