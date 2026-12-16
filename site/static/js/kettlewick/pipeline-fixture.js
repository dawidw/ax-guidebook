import { dealCard, pipelineKanban } from "./shared.js";

/** Shared renewal pipeline for What is AX (Regular UX) and D1 demo context */
export const RENEWAL_PIPELINE = pipelineKanban({
  upcoming: [
    dealCard({
      company: "Alder & Finch",
      value: "$42k",
      stage: "Upcoming",
      mono: "AF",
      agentNote: "Reading history (3 of 24)",
    }),
    dealCard({ company: "Marlow Row", value: "$31k", stage: "Upcoming", mono: "MR", status: "Waiting for billing." }),
  ],
  contacted: [dealCard({ company: "Quarry Bay Foods", value: "$56k", stage: "Contacted", mono: "QB" })],
  negotiating: [dealCard({ company: "Pellam Studio", value: "$28k", stage: "Negotiating", mono: "PS" })],
});