import type { CoconutDefinition } from "./types";

export const peteBadGuyCoconut: CoconutDefinition = {
  id: "coconut-026",
  catalogNumber: 26,
  name: "Pete",
  version: "Bad Guy",
  fullName: "Pete - Bad Guy",
  versionLabel: "Beta 2",
  inkType: ["emerald"],
  fourCopyCardNames: ["Pete - Bad Guy"],
  reminderText: "(You can have up to 4 copies of Pete - Bad Guy in your deck.)",
  text: "Whenever you play an action, if it's the second action you played this turn, chosen opposing character gains Reckless and can't challenge your characters or locations until the start of your next turn.",
  source: { image: "Ravensburger app catalog image 026_d03ccde60045 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-026-1",
      type: "triggered",
      text: "Whenever you play an action, if it's the second action you played this turn, chosen opposing character gains Reckless and can't challenge your characters or locations until the start of your next turn.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "action" },
        timing: "whenever",
      },
      condition: {
        type: "turn-metric",
        metric: "played-actions",
        comparison: { operator: "eq", value: 2 },
      },
      effect: {
        type: "sequence",
        steps: [
          {
            type: "gain-keyword",
            keyword: "Reckless",
            duration: "until-start-of-next-turn",
            target: {
              selector: "chosen",
              count: 1,
              owner: "opponent",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
          {
            type: "restriction",
            restriction: "cant-challenge",
            defenderPlayers: "CONTROLLER",
            target: { ref: "previous-target" },
            duration: "until-start-of-next-turn",
          },
        ],
      },
    },
  ],
};
