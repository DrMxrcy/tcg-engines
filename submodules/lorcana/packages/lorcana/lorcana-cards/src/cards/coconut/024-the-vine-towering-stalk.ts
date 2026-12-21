import type { CoconutDefinition } from "./types";

// "Once during your turn ... you may" with no printed cost: used like an
// activated ability, once per turn (ruling Q15, plan 152). The discount counts
// your Floodborn characters in play when it resolves.
export const theVineToweringStalkCoconut: CoconutDefinition = {
  id: "coconut-024",
  catalogNumber: 24,
  name: "The Vine",
  version: "Towering Stalk",
  fullName: "The Vine - Towering Stalk",
  versionLabel: "Beta 2",
  inkType: ["steel"],
  fourCopyCardNames: ["The Vine - Towering Stalk"],
  reminderText: "(You can have up to 4 copies of The Vine - Towering Stalk in your deck.)",
  text: "Once during your turn, for each Floodborn character you have in play, you may pay 1 {I} less for the next Floodborn character you play this turn.",
  source: { image: "Ravensburger app catalog image 024 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-024-1",
      type: "activated",
      text: "Once during your turn, for each Floodborn character you have in play, you may pay 1 {I} less for the next Floodborn character you play this turn.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "cost-reduction",
        amount: {
          type: "classification-character-count",
          classification: "Floodborn",
          controller: "you",
        },
        cardType: "character",
        classification: "Floodborn",
        duration: "next-play-this-turn",
        target: "CONTROLLER",
      },
    },
  ],
};
