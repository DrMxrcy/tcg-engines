import type { CoconutDefinition } from "./types";

export const aladdinAndGenieMischievousPalsCoconut: CoconutDefinition = {
  id: "coconut-023",
  catalogNumber: 23,
  name: "Aladdin & Genie",
  version: "Mischievous Pals",
  fullName: "Aladdin & Genie - Mischievous Pals",
  versionLabel: "Beta 2.1",
  inkType: ["amethyst", "emerald"],
  fourCopyCardNames: ["Aladdin & Genie - Mischievous Pals"],
  reminderText: "(You can have up to 4 copies of Aladdin & Genie - Mischievous Pals in your deck.)",
  text: "During your turn, whenever you draw a card, if it's the third card you drew this turn, gain 1 lore. If you have a character named Aladdin and a character named Genie in play, gain 2 lore instead.",
  source: {
    image: "RAV_Lukas post of 2026-11-26 in the official Discord, Aladdin & Genie v2.1 image (footer Beta 2.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-023-1",
      type: "triggered",
      text: "During your turn, whenever you draw a card, if it's the third card you drew this turn, gain 1 lore. If you have a character named Aladdin and a character named Genie in play, gain 2 lore instead.",
      trigger: {
        event: "draw",
        on: "YOU",
        timing: "whenever",
        restrictions: [{ type: "during-turn", whose: "your" }],
        condition: {
          type: "turn-metric",
          metric: "cards-drawn-by-player",
          playerScope: "you",
          comparison: { operator: "eq", value: 3 },
        },
      },
      effect: {
        type: "conditional",
        condition: {
          type: "and",
          conditions: [
            { type: "has-named-character", name: "Aladdin", controller: "you" },
            { type: "has-named-character", name: "Genie", controller: "you" },
          ],
        },
        then: { type: "gain-lore", amount: 2, target: "CONTROLLER" },
        else: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    },
  ],
};
