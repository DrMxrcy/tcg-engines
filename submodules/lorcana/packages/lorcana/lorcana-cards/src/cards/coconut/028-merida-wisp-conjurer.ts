import type { CoconutDefinition } from "./types";

// "The next character you play this turn enters play exerted": using the first
// ability gives the Coconut a marker for this turn ("waiting"); the first
// character you play after that gives it a second marker ("done"). While it has
// the first marker and not the second, your characters enter play exerted, so
// that character really enters exerted and the second ability sees it.
const NEXT_ENTERS_EXERTED = "coconut-028-next-enters-exerted";
const NEXT_ENTERED = "coconut-028-next-entered";

export const meridaWispConjurerCoconut: CoconutDefinition = {
  id: "coconut-028",
  catalogNumber: 28,
  name: "Merida",
  version: "Wisp Conjurer",
  fullName: "Merida - Wisp Conjurer",
  versionLabel: "Beta 2",
  inkType: ["amethyst"],
  fourCopyCardNames: ["Merida - Wisp Conjurer"],
  reminderText: "(You can have up to 4 copies of Merida - Wisp Conjurer in your deck.)",
  text: "Once during your turn, you may have the next character you play this turn enter play exerted.\nWhenever a character of yours enters play exerted, you may pay 1 {I} to gain 1 lore.",
  source: {
    image:
      "Ravensburger app catalog image 028 (028_e83cfe4372e26f8d55ac6e59d8384b030f124e69.jpg, footer Beta 2)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      // Used like an activated ability (ruling Q15).
      id: "coconut-028-1",
      type: "activated",
      text: "Once during your turn, you may have the next character you play this turn enter play exerted.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "grant-ability",
            ability: { type: NEXT_ENTERS_EXERTED },
            target: "SELF",
            duration: "this-turn",
          },
          {
            type: "create-triggered-ability",
            lifecycle: { kind: "floating", duration: "this-turn" },
            ability: {
              id: "coconut-028-1-floating",
              autoResolve: true,
              trigger: {
                event: "play",
                on: { controller: "you", cardType: "character" },
                timing: "when",
                restrictions: [{ type: "once-per-turn" }],
              },
              effect: {
                type: "grant-ability",
                ability: { type: NEXT_ENTERED },
                target: "SELF",
                duration: "this-turn",
              },
            },
          },
        ],
      },
    },
    {
      id: "coconut-028-1-entry",
      type: "static",
      text: "Once during your turn, you may have the next character you play this turn enter play exerted.",
      condition: {
        type: "and",
        conditions: [
          { type: "has-granted-ability", abilityId: NEXT_ENTERS_EXERTED },
          { type: "not", condition: { type: "has-granted-ability", abilityId: NEXT_ENTERED } },
        ],
      },
      effect: {
        type: "restriction",
        restriction: "enters-play-exerted",
        target: "YOUR_CHARACTERS",
      },
    },
    {
      id: "coconut-028-2",
      type: "triggered",
      text: "Whenever a character of yours enters play exerted, you may pay 1 {I} to gain 1 lore.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character" },
        timing: "whenever",
      },
      condition: {
        type: "target-query",
        query: { selector: "all", reference: "trigger-subject", filters: [{ type: "exerted" }] },
        comparison: { operator: "gte", value: 1 },
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "pay-cost",
          cost: { ink: 1 },
          effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
        },
      },
    },
  ],
};
