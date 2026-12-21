import type { CoconutDefinition } from "./types";

export const moanaCuriousExplorerCoconut: CoconutDefinition = {
  id: "coconut-012",
  catalogNumber: 12,
  name: "Moana",
  version: "Curious Explorer",
  fullName: "Moana - Curious Explorer",
  versionLabel: "Beta",
  inkType: ["sapphire"],
  fourCopyCardNames: ["Moana - Curious Explorer"],
  reminderText: "(You can have up to 4 copies of Moana - Curious Explorer in your deck.)",
  text: "During your turn, if you have a Moana, Heihei, or Pua character in play, you may ink an additional card.",
  source: { image: "Ravensburger app catalog image 012 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-012-1",
      type: "static",
      text: "During your turn, if you have a Moana, Heihei, or Pua character in play, you may ink an additional card.",
      condition: {
        type: "and",
        conditions: [
          { type: "during-turn", whose: "your" },
          {
            type: "or",
            conditions: [
              { type: "has-named-character", name: "Moana", controller: "you" },
              { type: "has-named-character", name: "Heihei", controller: "you" },
              { type: "has-named-character", name: "Pua", controller: "you" },
            ],
          },
        ],
      },
      effect: { type: "additional-inkwell", amount: 1 },
    },
  ],
};
