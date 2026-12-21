import type { CoconutDefinition } from "./types";

export const woodyBuzzLightyearBestBuddiesCoconut: CoconutDefinition = {
  id: "coconut-019",
  catalogNumber: 19,
  name: "Woody & Buzz Lightyear",
  version: "Best Buddies",
  fullName: "Woody & Buzz Lightyear - Best Buddies",
  versionLabel: "Beta 2",
  inkType: ["amber", "emerald"],
  fourCopyCardNames: ["Woody & Buzz Lightyear - Best Buddies"],
  reminderText:
    "(You can have up to 4 copies of Woody & Buzz Lightyear - Best Buddies in your deck.)",
  text: "Once during your turn, you may pay 1 {I} less for the next Toy character you play this turn. If you do and you have a character named Woody and a character named Buzz Lightyear in play, draw a card.",
  source: { image: "Ravensburger app catalog image 019 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      // Used like an activated ability (ruling Q15); using it is the "if you do".
      id: "coconut-019-1",
      type: "activated",
      text: "Once during your turn, you may pay 1 {I} less for the next Toy character you play this turn. If you do and you have a character named Woody and a character named Buzz Lightyear in play, draw a card.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "cost-reduction",
            amount: 1,
            cardType: "character",
            classification: "Toy",
            duration: "next-play-this-turn",
            target: "CONTROLLER",
          },
          {
            type: "conditional",
            condition: {
              type: "and",
              conditions: [
                { type: "has-named-character", name: "Woody", controller: "you" },
                { type: "has-named-character", name: "Buzz Lightyear", controller: "you" },
              ],
            },
            then: { type: "draw", amount: 1, target: "CONTROLLER" },
          },
        ],
      },
    },
  ],
};
