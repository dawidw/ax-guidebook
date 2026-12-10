/** Swap hero copy: set ACTIVE to A, B, or C (text from guide.md). */
export const HERO_ACTIVE = "B";

export const HERO_VARIANTS = {
  A: {
    title:
      "Most design systems made their docs readable for agents. Fewer designed the agent's own experience.",
    subhead:
      "5 of the 17 systems I checked go deep on agent patterns like approvals and session states. 12 give coding agents access to docs through MCP, llms.txt, or Markdown pages. This guide is about the other side: what the person working with the agent sees.",
    primary: { label: "Start with the principles", href: "#principles" },
    secondary: { label: "Jump to the checklist", href: "#checklist" },
  },
  B: {
    title: "Your agent can act. Can your interface keep up?",
    subhead:
      "A practical guide to designing agentic experience: delegating, planning, waiting, approving, reviewing, undoing. Patterns, states, copy and a pre-ship checklist, written by a designer for designers.",
    primary: { label: "Start with the workflow", href: "patterns/delegating-a-task/" },
    secondary: { label: "Jump to the checklist", href: "checklist/" },
  },
  C: {
    title: "Design the agent's side of the work.",
    subhead: "Chat was the easy part. This guide covers what happens after someone hands an agent a task.",
    primary: { label: "Start with the principles", href: "#principles" },
    secondary: { label: "Jump to the checklist", href: "#checklist" },
  },
};