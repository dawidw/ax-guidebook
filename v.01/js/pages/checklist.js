import { openCheckDrawer, closeCheckDrawer, initCheckDrawerHost } from "../components/check-drawer.js";

const data = JSON.parse(document.getElementById("checklist-data")?.textContent || "{}");
const root = document.getElementById("checklist-root");
const drawer = document.getElementById("check-drawer");
const summary = document.querySelector("[data-checklist-summary]");
const base = document.querySelector('meta[name="ax-base"]')?.content || "/";
const STORAGE = "ax-checklist-v2";

let answers = {};
try {
  answers = JSON.parse(localStorage.getItem(STORAGE) || "{}");
} catch {}

const flat = [];
(data.groups || []).forEach((g) =>
  g.items.forEach((item) => flat.push({ ...item, group: g.title }))
);

let openIndex = null;

function setAnswer(item, value, row) {
  answers[item.text] = value;
  try {
    localStorage.setItem(STORAGE, JSON.stringify(answers));
  } catch {}
  row?.querySelectorAll("[data-answer]").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.answer === value ? "true" : "false");
  });
  updateSummary();
}

function updateSummary() {
  const yes = flat.filter((it) => answers[it.text] === "yes").length;
  summary.textContent = `${yes} of ${flat.length} answered yes`;
  const nos = flat.filter((it) => answers[it.text] === "no");
  const result = document.getElementById("checklist-result");
  const gaps = document.getElementById("checklist-gaps");
  if (nos.length) {
    result.hidden = false;
    gaps.innerHTML = nos.map((it) => `<li>${it.text}</li>`).join("");
  } else {
    result.hidden = true;
  }
}

function openDrawerAt(i) {
  const item = flat[i];
  if (!item) return;
  openIndex = i;
  openCheckDrawer(drawer, item, base, {
    getAnswer: () => answers[item.text],
    onAnswer: (val) => {
      const row = root.querySelector(`[data-i="${i}"]`)?.closest(".checklist-row");
      setAnswer(item, val, row);
    },
    hasNext: i < flat.length - 1,
    onNext: () => openDrawerAt(i + 1),
  });
}

let idx = 0;
root.innerHTML = (data.groups || [])
  .map((g) => {
    const items = g.items
      .map((item) => {
        const i = idx++;
        const cur = answers[item.text];
        return `<div class="checklist-row">
          <p class="checklist-q">${item.text}</p>
          <div class="checklist-row-actions">
            <div class="checklist-yesno v2-segmented" role="group" aria-label="Answer">
              <button type="button" data-answer="yes" data-i="${i}" aria-pressed="${cur === "yes" ? "true" : "false"}">Yes</button>
              <button type="button" data-answer="no" data-i="${i}" aria-pressed="${cur === "no" ? "true" : "false"}">No</button>
            </div>
            <button type="button" class="checklist-show link-arrow" data-show="${i}">Show me</button>
          </div>
        </div>`;
      })
      .join("");
    return `<details class="checklist-group" open>
      <summary class="checklist-group-summary">${g.title}</summary>
      <div class="checklist-group-body">${items}</div>
    </details>`;
  })
  .join("");

flat.forEach((item, i) => {
  const row = root.querySelector(`[data-i="${i}"]`)?.closest(".checklist-row");
  root.querySelector(`[data-answer="yes"][data-i="${i}"]`)?.addEventListener("click", () => setAnswer(item, "yes", row));
  root.querySelector(`[data-answer="no"][data-i="${i}"]`)?.addEventListener("click", () => setAnswer(item, "no", row));
  root.querySelector(`[data-show="${i}"]`)?.addEventListener("click", () => openDrawerAt(i));
});

initCheckDrawerHost(drawer);
updateSummary();

document.getElementById("checklist-copy-md")?.addEventListener("click", () => {
  const md = flat
    .filter((it) => answers[it.text] === "no")
    .map((it) => `- [ ] ${it.text}`)
    .join("\n");
  navigator.clipboard?.writeText(md);
});