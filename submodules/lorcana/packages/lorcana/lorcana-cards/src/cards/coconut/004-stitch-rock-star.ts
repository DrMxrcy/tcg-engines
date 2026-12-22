import type { CoconutDefinition } from "./types";

export const stitchRockStarCoconut: CoconutDefinition = {
  id: "coconut-004",
  catalogNumber: 4,
  name: "Stitch",
  version: "Rock Star",
  fullName: "Stitch - Rock Star",
  versionLabel: "Beta 1.1",
  inkType: ["amber"],
  fourCopyCardNames: ["Stitch - Rock Star"],
  reminderText: "(You can have up to 4 copies of Stitch - Rock Star in your deck.)",
  text: "Once during your turn, you may play a character with cost 2 or less for free. If that character was named Lilo or Stitch, chosen character gets +1 {L} this turn.",
  source: {
    image: "Ravensburger app catalog image 004 (footer Beta 1.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      // "Once during your turn, you may ..." with no printed cost is used like an
      // activated ability (ruling Q15).
      id: "coconut-004-1",
      type: "activated",
      text: "Once during your turn, you may play a character with cost 2 or less for free. If that character was named Lilo or Stitch, chosen character gets +1 {L} this turn.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "play-card",
            from: "hand",
            cardType: "character",
            costRestriction: { comparison: "less-or-equal", value: 2 },
            cost: "free",
          },
          {
            type: "conditional",
            condition: {
              type: "target-query",
              query: {
                selector: "all",
                // The card the play step played; the zone check keeps the
                // Coconut itself (the fallback source) out.
                reference: "chosen-or-source",
                filters: [
                  { type: "zone", zone: "play" },
                  {
                    type: "or",
                    filters: [
                      { type: "has-name", name: "Lilo" },
                      { type: "has-name", name: "Stitch" },
                    ],
                  },
                ],
              },
              comparison: { operator: "gte", value: 1 },
            },
            then: {
              type: "modify-stat",
              stat: "lore",
              modifier: 1,
              duration: "this-turn",
              // A target object, not "CHOSEN_CHARACTER": the string would reuse
              // the card picked for the play step instead of asking.
              target: {
                selector: "chosen",
                count: 1,
                owner: "any",
                zones: ["play"],
                cardTypes: ["character"],
              },
            },
          },
        ],
      },
    },
  ],
};
