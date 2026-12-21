import type { CoconutDefinition } from "./types";

export const mauiHalfSharkCoconut: CoconutDefinition = {
  id: "coconut-030",
  catalogNumber: 30,
  name: "Maui",
  version: "Half-Shark",
  fullName: "Maui - Half-Shark",
  versionLabel: "Beta 2",
  inkType: ["ruby"],
  fourCopyCardNames: ["Maui - Half-Shark"],
  reminderText: "(You can have up to 4 copies of Maui - Half-Shark in your deck.)",
  text: "During your turn, you pay 1 {I} less for the first action with cost 4 or more you play.",
  source: {
    image:
      "https://img.lorcanajudges.com/en/coconut/30/9d4036353713/w600.webp, mirror of the official catalog image 030 (footer Beta 2)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-030-1",
      type: "static",
      text: "During your turn, you pay 1 {I} less for the first action with cost 4 or more you play.",
      condition: {
        type: "and",
        conditions: [
          { type: "during-turn", whose: "your" },
          {
            type: "turn-metric",
            metric: "played-actions",
            minCost: 4,
            comparison: { operator: "eq", value: 0 },
          },
        ],
      },
      effect: { type: "cost-reduction", amount: 1, cardType: "action", minCost: 4 },
    },
  ],
};
