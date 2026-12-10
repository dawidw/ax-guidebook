import { initTwoFlows } from "../components/two-flows.js";

const data = JSON.parse(document.getElementById("what-is-ax-data")?.textContent || "{}");
let inner = document.getElementById("two-flows-root");
if (!inner) {
  inner = document.createElement("div");
  inner.id = "two-flows-root";
  document.querySelector("[data-two-flows]")?.appendChild(inner);
}
initTwoFlows(inner, data);

const changeSection = document.querySelector("[data-change-tabs]");
const changeTabs = changeSection?.querySelector(".change-tabs");
const changePanel = changeSection?.querySelector("[data-change-panel]");
const four = data.fourChanges || [];
if (changeTabs && changePanel && four.length) {
  let active = four[0].id;
  const render = () => {
    changeTabs.innerHTML = four
      .map(
        (c) =>
          `<button type="button" role="tab" data-id="${c.id}" aria-selected="${c.id === active ? "true" : "false"}">${c.title.replace(/\.$/, "")}</button>`
      )
      .join("");
    const cur = four.find((c) => c.id === active) || four[0];
    changePanel.textContent = cur.body;
  };
  changeTabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    active = b.dataset.id;
    render();
  });
  render();
}

const chips = document.querySelector("[data-opinion-chips]");
const base = document.querySelector('meta[name="ax-base"]')?.content || "/";
(data.questionMap || []).forEach((row) => {
  row.patterns?.forEach((slug) => {
    const a = document.createElement("a");
    a.className = "chip-link";
    a.href = `${base}patterns/${slug}/`;
    a.textContent = `${row.q}`;
    chips?.appendChild(a);
  });
});