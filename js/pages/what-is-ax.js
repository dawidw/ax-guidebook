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

function miniTimeline(which) {
  const you = which === "reg" ? 70 : 25;
  const agent = 100 - you;
  return `<div class="wia-mini-bars" role="img" aria-hidden="true">
    <div class="tl-track"><span class="tl-seg tl-you" style="flex:${you}"></span><span class="tl-seg tl-agent" style="flex:${agent}"></span></div>
  </div>`;
}

if (changeTabs && changePanel && four.length) {
  let active = four[0].id;
  let flowMode = "ax";
  const render = () => {
    changeTabs.innerHTML = four
      .map(
        (c) =>
          `<button type="button" role="tab" data-id="${c.id}" aria-selected="${c.id === active ? "true" : "false"}">${c.title.replace(/\.$/, "")}</button>`
      )
      .join("");
    const cur = four.find((c) => c.id === active) || four[0];
    changePanel.hidden = false;
    changePanel.innerHTML = `
      <div class="wia-scene-toggle v2-segmented" role="tablist" aria-label="UX mode">
        <button type="button" role="tab" data-flow="reg" aria-selected="${flowMode === "reg" ? "true" : "false"}">Regular UX</button>
        <button type="button" role="tab" data-flow="ax" aria-selected="${flowMode === "ax" ? "true" : "false"}">AX</button>
      </div>
      ${miniTimeline(flowMode)}
      <div class="wia-scene-copy">
        <p>${cur.body}</p>
        ${cur.readMore ? `<details class="wia-read-more"><summary>Read more</summary><p>${cur.readMore}</p></details>` : ""}
      </div>`;
  };
  changeTabs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    active = b.dataset.id;
    render();
  });
  changePanel.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-flow]");
    if (!b) return;
    flowMode = b.dataset.flow;
    render();
  });
  render();
}

const chips = document.querySelector("[data-opinion-chips]");
const base = document.querySelector('meta[name="ax-base"]')?.content || "/";
const meta = data.patternMeta || {};

(data.questionMap || []).forEach((row) => {
  const slug = row.patterns?.[0];
  if (!slug) return;
  const a = document.createElement("a");
  a.className = "opinion-chip";
  a.href = `${base}patterns/${slug}/`;
  const nums = (row.patterns || []).map((s) => meta[s]?.number).filter(Boolean).join(" · ");
  a.innerHTML = `<span class="chip-q">${row.q}</span>${nums ? `<span class="chip-num">${nums}</span>` : ""}`;
  chips?.appendChild(a);
});