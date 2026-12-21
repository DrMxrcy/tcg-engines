import type { CoconutDefinition } from "./types";

/** Id of the ability the Coconut gains ("Your characters get +2 {L}."). */
const MERRY_AS_THE_MORNING_GAIN = "coconut-009-gained";

export const snowWhiteMerryAsTheMorningCoconut: CoconutDefinition = {
  id: "coconut-009",
  catalogNumber: 9,
  name: "Snow White",
  version: "Merry as the Morning",
  fullName: "Snow White - Merry as the Morning",
  versionLabel: "Beta 1.1",
  inkType: ["amethyst"],
  fourCopyCardNames: ["Snow White - Merry as the Morning"],
  reminderText: "(You can have up to 4 copies of Snow White - Merry as the Morning in your deck.)",
  text: 'Once per game during your turn, you may reveal your hand. If you have a Snow White and 7 or more Seven Dwarfs character cards with different names among the cards in your hand, in your discard, and in play, this [Coconut] gains "Your characters get +2 {L}."',
  source: {
    image: "Ravensburger app catalog image 009 (footer Beta 1.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      // Used like an activated ability (ruling Q15), once per game (ruling Q3).
      id: "coconut-009-1",
      type: "activated",
      text: 'Once per game during your turn, you may reveal your hand. If you have a Snow White and 7 or more Seven Dwarfs character cards with different names among the cards in your hand, in your discard, and in play, this [Coconut] gains "Your characters get +2 {L}."',
      cost: {},
      restrictions: [{ type: "once-per-game" }, { type: "during-turn", whose: "your" }],
      effect: {
        type: "sequence",
        steps: [
          { type: "reveal-hand", target: "CONTROLLER", visibility: "all" },
          {
            type: "conditional",
            condition: {
              type: "and",
              conditions: [
                {
                  type: "target-query",
                  query: {
                    selector: "all",
                    owner: "you",
                    zones: ["hand", "discard", "play"],
                    cardType: "character",
                    filters: [{ type: "has-name", name: "Snow White" }],
                  },
                  comparison: { operator: "gte", value: 1 },
                },
                {
                  type: "target-query",
                  query: {
                    selector: "all",
                    owner: "you",
                    zones: ["hand", "discard", "play"],
                    cardType: "character",
                    filters: [{ type: "has-classification", classification: "Seven Dwarfs" }],
                  },
                  comparison: { operator: "gte", value: 7 },
                  countDistinctNames: true,
                },
              ],
            },
            // Ruling Q5: the Coconut gains the ability for the rest of the game.
            then: {
              type: "grant-ability",
              ability: { type: MERRY_AS_THE_MORNING_GAIN },
              target: "SELF",
              duration: "permanent",
            },
          },
        ],
      },
    },
    {
      // The gained ability: on once the Coconut has gained it, for every
      // character of its player, including ones played later (ruling Q5).
      id: "coconut-009-2",
      type: "static",
      text: "Your characters get +2 {L}.",
      condition: { type: "has-granted-ability", abilityId: MERRY_AS_THE_MORNING_GAIN },
      effect: { type: "modify-stat", stat: "lore", modifier: 2, target: "YOUR_CHARACTERS" },
    },
  ],
};
