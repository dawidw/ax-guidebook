import { mountDemo } from "../demos/registry.js";

function initStateVocabTabs() {
  const tabs = [...document.querySelectorAll("[data-vocab-tab]")];
  const panels = [...document.querySelectorAll("[data-vocab-panel]")];
  if (!tabs.length) return;
  const activate = (id) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.vocabTab === id ? "true" : "false"));
    panels.forEach((p) => {
      p.hidden = p.dataset.vocabPanel !== id;
    });
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activate(tab.dataset.vocabTab));
  });
  const initial = tabs.find((t) => t.getAttribute("aria-selected") === "true")?.dataset.vocabTab || "names";
  activate(initial);
}

initStateVocabTabs();

mountDemo("d12", document.querySelector('[data-demo="d12"]'));
mountDemo("d13", document.querySelector('[data-demo="d13"]'));

const nf = document.querySelector("[data-notify-filter]");
if (nf) {
  const events = ["Queued", "Planning", "Working", "Working", "Needs input", "Working", "Ready for review", "Completed"];
  nf.innerHTML = `
    <motion.div class="notify-filter v2-card">
      <p class="notify-filter-label">Notification stream</p>
      <motion.div class="notify-feed" role="list">${events
        .map((e) => `<span class="notify-pill" role="listitem">${e}</span>`)
        .join("")}</div>
      <motion.div class="v2-segmented notify-mode-toggle" role="tablist" aria-label="Notify filter">
        <button type="button" role="tab" data-mode="all" aria-selected="true">Notify on every change</button>
        <button type="button" role="tab" data-mode="person" aria-selected="false">Notify only when a person acts</button>
      </motion.div>
    </motion.div>`.replace(/motion\./g, "");
  nf.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      nf.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      const personOnly = btn.dataset.mode === "person";
      nf.querySelectorAll(".notify-pill").forEach((pill, i) => {
        const person = [4, 6].includes(i);
        pill.classList.toggle("kw-person", person);
        pill.hidden = personOnly && !person;
      });
    });
  });
}

const sr = document.querySelector("[data-surface-row]");
if (sr) {
  sr.innerHTML = `
    <motion.div class="surface-row-ui v2-card" data-ui-stage>
      <p class="surface-row-label">Same task on three surfaces</p>
      <motion.div class="v2-segmented surface-toggle" role="tablist">
        <button type="button" role="tab" data-chaos="0" aria-selected="true">Shared vocabulary</button>
        <button type="button" role="tab" data-chaos="1" aria-selected="false">Chaos labels</button>
      </motion.div>
      <motion.div class="surface-samples">
        <span class="surface-chip">Card</span>
        <span class="surface-chip">Notification</span>
        <span class="surface-chip">Activity log</span>
      </motion.div>
      <div class="surface-values" data-surface-text>
        <span class="surface-chip is-value">Needs input</span>
        <span class="surface-chip is-value">Needs input</span>
        <span class="surface-chip is-value">Needs input</span>
      </div>
    </motion.div>`.replace(/motion\./g, "");
  let chaos = false;
  sr.querySelectorAll("[data-chaos]").forEach((btn) => {
    btn.addEventListener("click", () => {
      chaos = btn.dataset.chaos === "1";
      sr.querySelectorAll("[data-chaos]").forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      const labels = chaos
        ? ["Working", "In progress", "Almost done"]
        : ["Needs input", "Needs input", "Needs input"];
      sr.querySelector("[data-surface-text]").innerHTML = labels
        .map((l) => `<span class="surface-chip is-value">${l}</span>`)
        .join("");
    });
  });
}