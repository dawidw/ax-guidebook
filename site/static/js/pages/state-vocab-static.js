function initStateVocabTabs() {
  const tabs = [...document.querySelectorAll("[data-vocab-tab]")];
  const panels = [...document.querySelectorAll("[data-vocab-panel]")];
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.vocabTab;
      tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
      panels.forEach((p) => {
        p.hidden = p.dataset.vocabPanel !== id;
      });
    });
  });
}

initStateVocabTabs();