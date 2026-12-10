import { initPrincipleDeck } from "../components/principle-deck.js";

const raw = JSON.parse(document.getElementById("principles-data")?.textContent || "{}");
const items = (raw.items || []).map((p, i) => ({
  ...p,
  number: `2.${i + 1}`,
  pattern:
    {
      "show-who-acted": "identity-and-explainability",
      "agents-never-pass-as-people": "identity-and-explainability",
      "match-friction-to-risk": "approval-ladder",
      "never-make-people-babysit": "background-work-and-progress",
      "show-the-work": "background-work-and-progress",
      "delegation-is-not-the-end-of-control": "background-work-and-progress",
      "every-action-has-a-way-back": "undo-and-revert-log",
      "one-name-per-state": "state-vocabulary",
    }[p.id] || "delegating-a-task",
}));
const base = document.querySelector('meta[name="ax-base"]')?.content || "/";
initPrincipleDeck(
  document.getElementById("principles-rail"),
  document.getElementById("principles-detail"),
  items,
  base
);