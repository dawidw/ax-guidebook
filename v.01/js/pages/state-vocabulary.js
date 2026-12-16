import { mountDemo } from "../demos/registry.js";

mountDemo("d13", document.querySelector('[data-demo="d13"]'));

const NOTIFY_EVENTS = [
  "Queued",
  "Planning",
  "Working",
  "Working",
  "Needs input",
  "Working",
  "Ready for review",
  "Completed",
];

const PERSON_NOTIFY = new Set([4, 6]);

const nf = document.querySelector("[data-notify-filter]");
if (nf) {
  const pill = (label, person) =>
    `<span class="notify-pill${person ? " kw-person" : ""}" role="listitem">${label}</span>`;
  const allPills = NOTIFY_EVENTS.map((e, i) => pill(e, PERSON_NOTIFY.has(i))).join("");
  const personPills = NOTIFY_EVENTS.map((e, i) =>
    PERSON_NOTIFY.has(i) ? pill(e, true) : ""
  ).join("");
  nf.innerHTML = `
    <h3 class="state-vocab-subheading">Notification stream</h3>
    <p class="state-vocab-notify-intro">Same states as the task card, shown as a stream of pings. Compare every change against only the moments that need Ana.</p>
    <div class="notify-compare">
      <div class="notify-compare-col">
        <p class="notify-compare-title">Notify on every change</p>
        <p class="notify-compare-count"><strong>${NOTIFY_EVENTS.length}</strong> notifications</p>
        <div class="notify-feed" role="list">${allPills}</div>
      </div>
      <div class="notify-compare-col">
        <p class="notify-compare-title">Notify only when a person acts</p>
        <p class="notify-compare-count"><strong>${PERSON_NOTIFY.size}</strong> notifications</p>
        <div class="notify-feed" role="list">${personPills}</div>
      </div>
    </div>`;
}

const sr = document.querySelector("[data-surface-row]");
if (sr) {
  const shared = ["Needs input", "Needs input", "Needs input"];
  const chaos = ["Working", "In progress", "Almost done"];
  const cell = (t) => `<span class="surface-table-cell">${t}</span>`;
  sr.innerHTML = `
    <h3 class="state-vocab-subheading">Same task on three surfaces</h3>
    <div class="surface-compare-table" role="table">
      <div class="surface-compare-row surface-compare-head" role="row">
        <span class="surface-table-label" role="columnheader"></span>
        <span role="columnheader">Card</span>
        <span role="columnheader">Notification</span>
        <span role="columnheader">Activity log</span>
      </div>
      <div class="surface-compare-row" role="row">
        <span class="surface-table-label" role="rowheader">Shared vocabulary</span>
        ${shared.map(cell).join("")}
      </div>
      <div class="surface-compare-row" role="row">
        <span class="surface-table-label" role="rowheader">Chaos labels</span>
        ${chaos.map(cell).join("")}
      </div>
    </div>`;
}