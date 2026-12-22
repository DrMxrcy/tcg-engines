import { robinsBow } from "../003/items/098-robins-bow";
import type { CoconutDefinition } from "./types";

export const robinHoodSneakySleuthCoconut: CoconutDefinition = {
  id: "coconut-014",
  catalogNumber: 14,
  name: "Robin Hood",
  version: "Sneaky Sleuth",
  fullName: "Robin Hood - Sneaky Sleuth",
  versionLabel: "Beta 1.1",
  inkType: ["emerald"],
  fourCopyCardNames: ["Robin Hood - Sneaky Sleuth"],
  reminderText: "(You can have up to 4 copies of Robin Hood - Sneaky Sleuth in your deck.)",
  text: "At the start of your first turn, you may play an item card named Robin's Bow from your collection for free.\nWhenever you play a character named Robin Hood, deal 1 damage to chosen opposing character or location.",
  source: {
    image: "Ravensburger app catalog image 014 (footer Beta 1.1)",
    checkedOn: "2026-12-21",
  },
  // The Bow comes from outside the deck and its 60 cards (ruling Q4).
  collection: [robinsBow],
  abilities: [
    {
      id: "coconut-014-1",
      type: "triggered",
      text: "At the start of your first turn, you may play an item card named Robin's Bow from your collection for free.",
      trigger: { event: "start-turn", on: "YOU", timing: "at" },
      condition: { type: "first-turn" },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "play-card",
          from: "collection",
          cardType: "item",
          filter: { name: "Robin's Bow" },
          cost: "free",
        },
      },
    },
    {
      id: "coconut-014-2",
      type: "triggered",
      text: "Whenever you play a character named Robin Hood, deal 1 damage to chosen opposing character or location.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character", name: "Robin Hood" },
        timing: "whenever",
      },
      effect: {
        type: "deal-damage",
        amount: 1,
        target: {
          selector: "chosen",
          count: 1,
          owner: "opponent",
          zones: ["play"],
          cardTypes: ["character", "location"],
        },
      },
    },
  ],
};
