import type { CoconutDefinition } from "./types";

// Only the active player's characters quest, so "a character" during your turn
// is one of yours.
export const johnSilverGreedyTreasureSeekerCoconut: CoconutDefinition = {
  id: "coconut-013",
  catalogNumber: 13,
  name: "John Silver",
  version: "Greedy Treasure Seeker",
  fullName: "John Silver - Greedy Treasure Seeker",
  versionLabel: "Beta 2.1",
  inkType: ["steel"],
  fourCopyCardNames: ["John Silver - Greedy Treasure Seeker"],
  reminderText:
    "(You can have up to 4 copies of John Silver - Greedy Treasure Seeker in your deck.)",
  text: "Once during your turn, whenever a character quests while at a location, you may discard your hand. If you do, draw cards equal to that character's {L}.",
  source: {
    image: "RAV_Lukas post 2026-11-26, official Disney Lorcana Discord (footer Beta 2.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-013-1",
      type: "triggered",
      text: "Once during your turn, whenever a character quests while at a location, you may discard your hand. If you do, draw cards equal to that character's {L}.",
      trigger: {
        event: "quest",
        on: { cardType: "character", controller: "you", filters: [{ type: "at-location" }] },
        timing: "whenever",
        restrictions: [{ type: "once-per-turn" }, { type: "during-turn", whose: "your" }],
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "sequence",
          steps: [
            { type: "discard", amount: "all", from: "hand", target: "CONTROLLER" },
            {
              type: "draw",
              amount: { type: "lore-value-of", target: { reference: "trigger-subject" } },
              target: "CONTROLLER",
            },
          ],
        },
      },
    },
  ],
};
