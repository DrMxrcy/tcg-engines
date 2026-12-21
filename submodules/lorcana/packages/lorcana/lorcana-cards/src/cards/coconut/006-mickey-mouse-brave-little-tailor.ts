import type { CoconutDefinition } from "./types";

// The engine plays cards only from hand, so of "hand, deck, and discard" only
// the hand grant changes play today (gain-shift, plan 155); deck and discard
// stay listed so the grant follows the text if an effect ever plays from there.
export const mickeyMouseBraveLittleTailorCoconut: CoconutDefinition = {
  id: "coconut-006",
  catalogNumber: 6,
  name: "Mickey Mouse",
  version: "Brave Little Tailor",
  fullName: "Mickey Mouse - Brave Little Tailor",
  versionLabel: "Beta",
  inkType: ["ruby"],
  fourCopyCardNames: ["Mickey Mouse - Brave Little Tailor"],
  reminderText: "(You can have up to 4 copies of Mickey Mouse - Brave Little Tailor in your deck.)",
  text: "Mickey Mouse character cards in your hand, deck, and discard gain Shift 2 {I}.",
  source: { image: "Ravensburger app catalog image 006 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-006-1",
      type: "static",
      text: "Mickey Mouse character cards in your hand, deck, and discard gain Shift 2 {I}.",
      effect: {
        type: "gain-shift",
        cost: { ink: 2 },
        zones: ["hand", "deck", "discard"],
        cardType: "character",
        name: "Mickey Mouse",
      },
    },
  ],
};
