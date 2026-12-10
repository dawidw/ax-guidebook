import { mountDemo } from "../demos/registry.js";

mountDemo("d12", document.querySelector('[data-demo="d12"]'));
mountDemo("d13", document.querySelector('[data-demo="d13"]'));

const nf = document.querySelector("[data-notify-filter]");
if (nf) {
  const events = ["Queued", "Planning", "Working", "Working", "Needs input", "Working", "Ready for review", "Completed"];
  nf.innerHTML = `
    <motion.div class="notify-filter">
      <div class="notify-feed">${events.map((e) => `<span class="notify-pill">${e}</span>`).join("")}</div>
      <div class="contrast-toggle" role="tablist">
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
        pill.classList.toggle("kw-person", personOnly ? person : true);
        pill.hidden = personOnly && !person;
      });
    });
  });
}

const sr = document.querySelector("[data-surface-row]");
if (sr) {
  sr.innerHTML = `
    <motion.div class="surface-row-ui kw-card" data-ui-stage>
      <button type="button" class="kw-btn" data-toggle-surface>Toggle chaos vs vocabulary</button>
      <p data-surface-text>Needs input · Needs input · Needs input</p>
    </motion.div>`.replace(/motion\./g, "");
  let chaos = false;
  sr.querySelector("[data-toggle-surface]")?.addEventListener("click", () => {
    chaos = !chaos;
    sr.querySelector("[data-surface-text]").textContent = chaos
      ? "Working · In progress · Almost done"
      : "Needs input · Needs input · Needs input";
  });
}