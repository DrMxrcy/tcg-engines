import type { CoconutDefinition } from "./types";

// "All characters" includes opposing characters, and "opposing" is measured from
// the Coconut's owner (ruling Q6, plan 152).
export const sisuEmboldenedWarriorCoconut: CoconutDefinition = {
  id: "coconut-016",
  catalogNumber: 16,
  name: "Sisu",
  version: "Emboldened Warrior",
  fullName: "Sisu - Emboldened Warrior",
  versionLabel: "Beta",
  inkType: ["ruby"],
  fourCopyCardNames: ["Sisu - Emboldened Warrior"],
  reminderText: "(You can have up to 4 copies of Sisu - Emboldened Warrior in your deck.)",
  text: "All characters with more {S} than each opposing character can quest the turn they're played.",
  source: { image: "Ravensburger app catalog image 016 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-016-1",
      type: "static",
      text: "All characters with more {S} than each opposing character can quest the turn they're played.",
      effect: {
        type: "restriction",
        restriction: "can-quest-turn-played",
        target: {
          selector: "all",
          count: "all",
          owner: "any",
          cardTypes: ["character"],
          zones: ["play"],
          filter: [{ type: "strength-vs-each-opposing", comparison: "greater" }],
        },
      },
    },
  ],
};
