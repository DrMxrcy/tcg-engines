import type { CoconutDefinition } from "./types";

export const tinkerBellGiantFairyCoconut: CoconutDefinition = {
  id: "coconut-015",
  catalogNumber: 15,
  name: "Tinker Bell",
  version: "Giant Fairy",
  fullName: "Tinker Bell - Giant Fairy",
  versionLabel: "Beta",
  inkType: ["steel"],
  fourCopyCardNames: ["Tinker Bell - Giant Fairy"],
  reminderText: "(You can have up to 4 copies of Tinker Bell - Giant Fairy in your deck.)",
  text: "Whenever one of your other abilities or actions deals damage to an opposing character, deal 1 damage to that character.",
  source: { image: "Ravensburger app catalog image 015 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-015-1",
      type: "triggered",
      text: "Whenever one of your other abilities or actions deals damage to an opposing character, deal 1 damage to that character.",
      trigger: {
        event: "deal-damage",
        on: { controller: "opponent", cardType: "character" },
        timing: "whenever",
        sourceFilter: { sourceController: "you", otherAbilities: true },
      },
      effect: { type: "deal-damage", amount: 1, target: { ref: "trigger-subject" } },
    },
  ],
};
