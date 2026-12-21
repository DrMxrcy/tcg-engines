import type { CoconutDefinition } from "./types";

export const mrIncredibleSuperStrongCoconut: CoconutDefinition = {
  id: "coconut-011",
  catalogNumber: 11,
  name: "Mr. Incredible",
  version: "Super Strong",
  fullName: "Mr. Incredible - Super Strong",
  versionLabel: "Beta",
  inkType: ["ruby"],
  fourCopyCardNames: ["Mr. Incredible - Super Strong"],
  reminderText: "(You can have up to 4 copies of Mr. Incredible - Super Strong in your deck.)",
  text: "Whenever you play a Super character, they gain Rush this turn and you may exert chosen opposing character with less {S} than them.",
  source: { image: "Ravensburger app catalog image 011 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-011-1",
      type: "triggered",
      text: "Whenever you play a Super character, they gain Rush this turn and you may exert chosen opposing character with less {S} than them.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character", classification: "Super" },
        timing: "whenever",
      },
      effect: {
        type: "sequence",
        steps: [
          {
            type: "gain-keyword",
            keyword: "Rush",
            duration: "this-turn",
            target: { ref: "trigger-subject" },
          },
          {
            type: "optional",
            chooser: "CONTROLLER",
            effect: {
              type: "exert",
              target: {
                selector: "chosen",
                count: 1,
                owner: "opponent",
                zones: ["play"],
                cardTypes: ["character"],
                filter: [
                  { type: "strength-comparison", comparison: "less", value: "trigger-subject" },
                ],
              },
            },
          },
        ],
      },
    },
  ],
};
