import type { CoconutDefinition } from "./types";

export const mufasaRulerOfPrideRockCoconut: CoconutDefinition = {
  id: "coconut-007",
  catalogNumber: 7,
  name: "Mufasa",
  version: "Ruler of Pride Rock",
  fullName: "Mufasa - Ruler of Pride Rock",
  versionLabel: "Beta 1.1",
  inkType: ["sapphire"],
  fourCopyCardNames: ["Mufasa - Ruler of Pride Rock"],
  reminderText: "(You can have up to 4 copies of Mufasa - Ruler of Pride Rock in your deck.)",
  text: "Once during your turn, you may pay 5 {I} to put the top 2 cards of your deck into your inkwell facedown and exerted.",
  source: {
    image: "Ravensburger app catalog image 007 (footer Beta 1.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      // Used like an activated ability (ruling Q15); the 5 {I} is its cost.
      id: "coconut-007-1",
      type: "activated",
      text: "Once during your turn, you may pay 5 {I} to put the top 2 cards of your deck into your inkwell facedown and exerted.",
      cost: { ink: 5 },
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "put-into-inkwell",
            source: "top-of-deck",
            target: "CONTROLLER",
            exerted: true,
            facedown: true,
          },
          {
            type: "put-into-inkwell",
            source: "top-of-deck",
            target: "CONTROLLER",
            exerted: true,
            facedown: true,
          },
        ],
      },
    },
  ],
};
