export function initInspector(root = document.querySelector("[data-inspector]")) {
  if (!root) return;
  const tabs = root.querySelectorAll('[role="tab"]');
  const panels = root.querySelectorAll('[role="tabpanel"]');
  const select = (id) => {
    tabs.forEach((tab) => {
      const on = tab.id === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach((panel) => {
      const on = panel.getAttribute("aria-labelledby") === id;
      panel.hidden = !on;
      panel.classList.toggle("is-hidden", !on);
    });
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => select(tab.id));
    tab.addEventListener("keydown", (e) => {
      const list = [...tabs];
      const i = list.indexOf(tab);
      if (e.key === "ArrowRight") list[(i + 1) % list.length].focus();
      if (e.key === "ArrowLeft") list[(i - 1 + list.length) % list.length].focus();
    });
  });
}

export function initDemoSegments() {
  const bar = document.querySelector(".demo-segmented");
  if (!bar) return;
  const tabs = bar.querySelectorAll("[data-demo-tab]");
  const panels = document.querySelectorAll("[data-demo]");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.demoTab;
      tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
      panels.forEach((p) => {
        p.hidden = p.dataset.demo !== id;
      });
    });
  });
}