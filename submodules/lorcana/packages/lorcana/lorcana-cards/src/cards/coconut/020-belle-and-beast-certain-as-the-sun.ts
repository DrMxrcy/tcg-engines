import type { CoconutDefinition } from "./types";

export const belleAndBeastCertainAsTheSunCoconut: CoconutDefinition = {
  id: "coconut-020",
  catalogNumber: 20,
  name: "Belle & Beast",
  version: "Certain as the Sun",
  fullName: "Belle & Beast - Certain as the Sun",
  versionLabel: "Beta 2",
  inkType: ["ruby", "sapphire"],
  fourCopyCardNames: ["Belle & Beast - Certain as the Sun"],
  reminderText: "(You can have up to 4 copies of Belle & Beast - Certain as the Sun in your deck.)",
  text: "Whenever one of your characters with cost 5 or more readies, draw a card.",
  source: { image: "Ravensburger app catalog image 020 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-020-1",
      type: "triggered",
      text: "Whenever one of your characters with cost 5 or more readies, draw a card.",
      trigger: {
        event: "ready",
        on: {
          controller: "you",
          cardType: "character",
          filters: [{ type: "cost-comparison", comparison: "greater-or-equal", value: 5 }],
        },
        timing: "whenever",
      },
      effect: { type: "draw", amount: 1, target: "CONTROLLER" },
    },
  ],
};
