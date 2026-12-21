import type { CoconutDefinition } from "./types";

export const theBlackCauldronCoconut: CoconutDefinition = {
  id: "coconut-027",
  catalogNumber: 27,
  name: "The Black Cauldron",
  fullName: "The Black Cauldron",
  versionLabel: "Beta 2",
  inkType: ["amber"],
  fourCopyCardNames: ["The Black Cauldron"],
  reminderText: "(You can have up to 4 copies of The Black Cauldron in your deck.)",
  text: "Whenever one of your characters is banished, you may put that card from your discard under one of your items named The Black Cauldron faceup.",
  source: { image: "Ravensburger app catalog image 027_20cc0163de69 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-027-1",
      type: "triggered",
      text: "Whenever one of your characters is banished, you may put that card from your discard under one of your items named The Black Cauldron faceup.",
      trigger: { event: "banish", on: "YOUR_CHARACTERS", timing: "whenever" },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "put-under",
          source: "trigger-subject",
          under: {
            selector: "chosen",
            count: 1,
            owner: "you",
            zones: ["play"],
            cardTypes: ["item"],
            filter: [{ type: "has-name", name: "The Black Cauldron" }],
          },
          faceup: true,
        },
      },
    },
  ],
};
