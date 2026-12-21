import type { CoconutDefinition } from "./types";

export const judyHoppsUncoveringCluesCoconut: CoconutDefinition = {
  id: "coconut-029",
  catalogNumber: 29,
  name: "Judy Hopps",
  version: "Uncovering Clues",
  fullName: "Judy Hopps - Uncovering Clues",
  versionLabel: "Beta 2.1",
  inkType: ["sapphire"],
  fourCopyCardNames: ["Judy Hopps - Uncovering Clues"],
  reminderText: "(You can have up to 4 copies of Judy Hopps - Uncovering Clues in your deck.)",
  text: "Whenever you play a Detective character, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.",
  source: {
    image: "RAV_Lukas post of 2026-11-26 in the official Discord, Judy Hopps v2.1 image (footer Beta 2.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-029-1",
      type: "triggered",
      text: "Whenever you play a Detective character, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character", classification: "Detective" },
        timing: "whenever",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "scry",
          amount: 1,
          target: "CONTROLLER",
          destinations: [
            { zone: "deck-top", min: 0, max: 1 },
            { zone: "deck-bottom", remainder: true },
          ],
        },
      },
    },
  ],
};
