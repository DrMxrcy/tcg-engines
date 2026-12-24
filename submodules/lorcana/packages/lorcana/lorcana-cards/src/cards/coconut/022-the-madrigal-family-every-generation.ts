import type { CoconutDefinition } from "./types";

export const theMadrigalFamilyEveryGenerationCoconut: CoconutDefinition = {
  id: "coconut-022",
  catalogNumber: 22,
  name: "The Madrigal Family",
  version: "Every Generation",
  fullName: "The Madrigal Family - Every Generation",
  versionLabel: "Beta 2.1",
  inkType: ["amber", "sapphire"],
  fourCopyCardNames: ["The Madrigal Family - Every Generation"],
  reminderText:
    "(You can have up to 4 copies of The Madrigal Family - Every Generation in your deck.)",
  text: "During your turn, whenever you remove 1 or more damage from one of your characters, you may ready them. If you do, they can't quest or challenge for the rest of this turn.",
  source: {
    image: "Ravensburger app catalog image 022 (footer Beta 2.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-022-1",
      type: "triggered",
      text: "During your turn, whenever you remove 1 or more damage from one of your characters, you may ready them. If you do, they can't quest or challenge for the rest of this turn.",
      trigger: {
        event: "remove-damage",
        sourceFilter: { sourceController: "you" },
        on: "YOUR_CHARACTERS",
        timing: "whenever",
        restrictions: [{ type: "during-turn", whose: "your" }],
      },
      effect: {
        type: "sequence",
        steps: [
          {
            type: "optional",
            chooser: "CONTROLLER",
            effect: { type: "ready", target: { ref: "trigger-subject" } },
          },
          {
            type: "conditional",
            condition: { type: "if-you-do" },
            then: {
              type: "restriction",
              restriction: "cant-quest-or-challenge",
              duration: "this-turn",
              target: { ref: "trigger-subject" },
            },
          },
        ],
      },
    },
  ],
};
