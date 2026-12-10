import { initTwoFlows } from "../components/two-flows.js";

const data = JSON.parse(document.getElementById("what-is-ax-data")?.textContent || "{}");
let inner = document.getElementById("two-flows-root");
if (!inner) {
  inner = document.createElement("div");
  inner.id = "two-flows-root";
  document.querySelector("[data-two-flows]")?.appendChild(inner);
}
initTwoFlows(inner, data);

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