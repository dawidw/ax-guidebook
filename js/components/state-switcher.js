/** States tab: vertical list of all states; click switches the demo. */

export function renderStateList(panel, states) {
  if (!panel || !states?.length) return;
  panel.innerHTML = `
    <div class="state-switcher" data-state-switcher>
      <div class="state-switcher-list" role="list">
        ${states
          .map(
            (s) => `
          <button type="button" class="state-switcher-btn" data-state-id="${s.id}" role="listitem">
            <span class="state-switcher-chip">
              <span class="state-switcher-dot${s.person ? " is-person" : ""}" aria-hidden="true"></span>
              <span class="state-switcher-label">${s.label}</span>
            </span>
            <span class="state-switcher-hint">${s.hint || ""}</span>
          </button>`
          )
          .join("")}
      </div>
    </div>`;
}

export function initStateSwitcher({ panel, api }) {
  const root = panel?.querySelector("[data-state-switcher]");
  if (!root || !api?.states?.length) return () => {};

  const states = api.states;
  let activeId = api.getState?.() || states[0]?.id;

  const syncUi = () => {
    const id = activeId || states[0]?.id;
    root.querySelectorAll("[data-state-id]").forEach((btn) => {
      const on = btn.dataset.stateId === id;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (id && api.setState) api.setState(id);
  };

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-state-id]");
    if (!btn) return;
    activeId = btn.dataset.stateId;
    syncUi();
  });

  syncUi();
  return () => {};
}