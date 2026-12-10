import { openCheckDrawer, initCheckDrawerHost } from "../components/check-drawer.js";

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
(data.groups || []).forEach((g) => g.items.forEach((item) => flat.push({ ...item, group: g.title })));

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

let idx = 0;
root.innerHTML = (data.groups || [])
  .map((g) => {
    const items = g.items
      .map((item) => {
        const i = idx++;
        return `<motion.div class="checklist-item">
          <p>${item.text}</p>
          <div class="checklist-actions">
            <button type="button" class="kw-btn" data-yes="${i}">Yes</button>
            <button type="button" class="kw-btn" data-no="${i}">No</button>
            <button type="button" class="kw-btn kw-btn-ghost" data-show="${i}">Show me</button>
          </div>
        </motion.div>`;
      })
      .join("");
    return `<details class="ax-expander checklist-group" open><summary>${g.title}</summary>${items}</details>`;
  })
  .join("")
  .replace(/motion\./g, "");

flat.forEach((item, i) => {
  root.querySelector(`[data-yes="${i}"]`)?.addEventListener("click", () => {
    answers[item.text] = "yes";
    try {
      localStorage.setItem(STORAGE, JSON.stringify(answers));
    } catch {}
    updateSummary();
  });
  root.querySelector(`[data-no="${i}"]`)?.addEventListener("click", () => {
    answers[item.text] = "no";
    try {
      localStorage.setItem(STORAGE, JSON.stringify(answers));
    } catch {}
    updateSummary();
  });
  root.querySelector(`[data-show="${i}"]`)?.addEventListener("click", () => openCheckDrawer(drawer, item, base));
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