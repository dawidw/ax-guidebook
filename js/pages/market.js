import { initMarketMatrix } from "../components/market-matrix.js";
import { SYSTEMS } from "../systems.js";

initMarketMatrix(document.getElementById("market-matrix"));

// Enhance simple page filters if legacy table exists
const tbody = document.getElementById("systems-body");
if (tbody && !tbody.innerHTML.trim()) {
  tbody.innerHTML = SYSTEMS.map(
    (s) => `<tr data-deep="${s.deep}" data-docs="${s.hasMcp || s.hasLlms}">
      <th scope="row"><a href="${s.url}" rel="noopener noreferrer">${s.name}</a></th>
      <td>${s.owner}</td>
      <td>${s.patterns}</td>
      <td>${s.components}</td>
      <td>${s.docs}</td>
    </tr>`
  ).join("");
}