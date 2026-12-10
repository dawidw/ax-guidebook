/** States tab: buttons call api.setState, optional Play walkthrough. */

export function renderStateList(panel, states) {
  if (!panel || !states?.length) return;
  panel.innerHTML = `
    <div class="state-switcher" data-state-switcher>
      <div class="state-switcher-list" role="list">
        ${states
          .map(
            (s) => `
          <button type="button" class="state-switcher-btn" data-state-id="${s.id}" role="listitem">
            <span class="state-switcher-label">${s.label}${s.person ? '<span class="state-person-dot" aria-hidden="true"></span>' : ""}</span>
            <span class="state-switcher-hint">${s.hint || ""}</span>
          </button>`
          )
          .join("")}
      </div>
      <div class="state-switcher-controls">
        <button type="button" class="kw-btn kw-btn-ghost" data-state-prev>Previous</button>
        <span data-state-counter>1 of ${states.length}</span>
        <button type="button" class="kw-btn kw-btn-ghost" data-state-next>Next</button>
        <button type="button" class="kw-btn" data-state-play>Play</button>
      </div>
    </div>`;
}

export function initStateSwitcher({ panel, api }) {
  const root = panel?.querySelector("[data-state-switcher]");
  if (!root || !api?.states?.length) return () => {};

  const states = api.states;
  let index = Math.max(
    0,
    states.findIndex((s) => s.id === (api.getState?.() || states[0].id))
  );
  let playTimer = null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const syncUi = () => {
    const id = states[index]?.id;
    root.querySelectorAll("[data-state-id]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.stateId === id);
      btn.setAttribute("aria-pressed", btn.dataset.stateId === id ? "true" : "false");
    });
    const counter = root.querySelector("[data-state-counter]");
    if (counter) counter.textContent = `${index + 1} of ${states.length}`;
    if (id && api.setState) api.setState(id);
  };

  const stopPlay = () => {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  };

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-state-id]");
    if (btn) {
      stopPlay();
      index = states.findIndex((s) => s.id === btn.dataset.stateId);
      syncUi();
      return;
    }
    if (e.target.closest("[data-state-prev]")) {
      stopPlay();
      index = (index - 1 + states.length) % states.length;
      syncUi();
      return;
    }
    if (e.target.closest("[data-state-next]")) {
      stopPlay();
      index = (index + 1) % states.length;
      syncUi();
      return;
    }
    if (e.target.closest("[data-state-play]")) {
      stopPlay();
      if (reduced) {
        index = (index + 1) % states.length;
        syncUi();
        return;
      }
      playTimer = setInterval(() => {
        index = (index + 1) % states.length;
        syncUi();
      }, 2500);
    }
  });

  root.addEventListener("focusin", stopPlay);

  syncUi();

  return () => stopPlay();
}