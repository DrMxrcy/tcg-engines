import type { CoconutDefinition } from "./types";

export const winnieThePoohHunnyWizardCoconut: CoconutDefinition = {
  id: "coconut-003",
  catalogNumber: 3,
  name: "Winnie the Pooh",
  version: "Hunny Wizard",
  fullName: "Winnie the Pooh - Hunny Wizard",
  versionLabel: "Beta",
  inkType: ["amethyst"],
  fourCopyCardNames: ["Winnie the Pooh - Hunny Wizard"],
  reminderText: "(You can have up to 4 copies of Winnie the Pooh - Hunny Wizard in your deck.)",
  text: "Whenever you play a character without an ability, you may pay 1 {I} to draw a card.",
  source: { image: "Ravensburger app catalog image 003 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-003-1",
      type: "triggered",
      text: "Whenever you play a character without an ability, you may pay 1 {I} to draw a card.",
      trigger: {
        event: "play",
        on: { cardType: "character", controller: "you", filters: [{ type: "without-ability" }] },
        timing: "whenever",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "pay-cost",
          cost: { ink: 1 },
          effect: { type: "draw", amount: 1, target: "CONTROLLER" },
        },
      },
    },
  ],
};
