import type { CoconutDefinition } from "./types";

export const donaldDuckFredHoneywellCoconut: CoconutDefinition = {
  id: "coconut-010",
  catalogNumber: 10,
  name: "Donald Duck",
  version: "Fred Honeywell",
  fullName: "Donald Duck - Fred Honeywell",
  versionLabel: "Beta 1.1",
  inkType: ["emerald"],
  fourCopyCardNames: ["Donald Duck - Fred Honeywell"],
  reminderText: "(You can have up to 4 copies of Donald Duck - Fred Honeywell in your deck.)",
  text: "You pay 1 {I} less to use Boost abilities and to play characters or locations with Boost.",
  source: {
    image: "Ravensburger app catalog image 010 (footer Beta 1.1)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-010-1",
      type: "static",
      text: "You pay 1 {I} less to use Boost abilities and to play characters or locations with Boost.",
      effect: { type: "ability-cost-reduction", amount: 1, keyword: "Boost" },
    },
    {
      id: "coconut-010-2",
      type: "static",
      text: "You pay 1 {I} less to use Boost abilities and to play characters or locations with Boost.",
      effect: {
        type: "cost-reduction",
        amount: 1,
        keyword: "Boost",
        cardType: ["character", "location"],
      },
    },
  ],
};
