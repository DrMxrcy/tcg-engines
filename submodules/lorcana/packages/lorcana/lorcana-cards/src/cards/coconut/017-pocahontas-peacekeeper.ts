import type { CoconutDefinition } from "./types";

export const pocahontasPeacekeeperCoconut: CoconutDefinition = {
  id: "coconut-017",
  catalogNumber: 17,
  name: "Pocahontas",
  version: "Peacekeeper",
  fullName: "Pocahontas - Peacekeeper",
  versionLabel: "Beta 2.1",
  inkType: ["amber"],
  fourCopyCardNames: ["Pocahontas - Peacekeeper"],
  reminderText: "(You can have up to 4 copies of Pocahontas - Peacekeeper in your deck.)",
  text: "At the end of your turn, if none of your characters challenged this turn and 1 or more quested this turn, chosen opposing character gains Adventurous until the start of your next turn and you gain 1 lore. (They can't challenge and must quest each turn if able.)",
  source: {
    image: "RAV_Lukas post 2026-11-26, official Discord, Pocahontas v2.1 (footer Beta 2.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-017-1",
      type: "triggered",
      text: "At the end of your turn, if none of your characters challenged this turn and 1 or more quested this turn, chosen opposing character gains Adventurous until the start of your next turn and you gain 1 lore. (They can't challenge and must quest each turn if able.)",
      trigger: { event: "end-turn", on: "YOU", timing: "at" },
      condition: {
        type: "and",
        conditions: [
          {
            type: "turn-metric",
            metric: "challenges-by-player",
            playerScope: "you",
            comparison: { operator: "eq", value: 0 },
          },
          {
            type: "turn-metric",
            metric: "quested-characters",
            comparison: { operator: "gte", value: 1 },
          },
        ],
      },
      effect: {
        type: "sequence",
        steps: [
          // Adventurous, by its reminder text: can't challenge and must quest if able.
          {
            type: "restriction",
            restriction: "cant-challenge",
            duration: "until-start-of-next-turn",
            target: "CHOSEN_OPPOSING_CHARACTER",
          },
          {
            type: "restriction",
            restriction: "must-quest",
            duration: "until-start-of-next-turn",
            target: { ref: "previous-target" },
          },
          { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        ],
      },
    },
  ],
};
