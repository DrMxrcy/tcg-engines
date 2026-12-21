import type { CoconutDefinition } from "./types";

export const scarFinallyKingCoconut: CoconutDefinition = {
  id: "coconut-001",
  catalogNumber: 1,
  name: "Scar",
  version: "Finally King",
  fullName: "Scar - Finally King",
  versionLabel: "Beta",
  inkType: ["steel"],
  fourCopyCardNames: ["Scar - Finally King"],
  reminderText: "(You can have up to 4 copies of Scar - Finally King in your deck.)",
  text: "During your turn, you pay 1 {I} less for the first Ally character you play.",
  source: { image: "Ravensburger app catalog image 001 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-001-1",
      type: "static",
      text: "During your turn, you pay 1 {I} less for the first Ally character you play.",
      condition: {
        type: "and",
        conditions: [
          { type: "during-turn", whose: "your" },
          {
            type: "turn-metric",
            metric: "played-character-with-classification",
            classification: "Ally",
            comparison: { operator: "eq", value: 0 },
          },
        ],
      },
      effect: {
        type: "cost-reduction",
        amount: 1,
        cardType: "character",
        classification: "Ally",
      },
    },
  ],
};
