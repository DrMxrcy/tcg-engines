import type { CoconutDefinition } from "./types";

// "+2 cost instead" for characters named Ursula: the first ability gives every
// character of yours +1, the second one gives those named Ursula one more (+2 in all).
export const ursulaDeceiverOfAllCoconut: CoconutDefinition = {
  id: "coconut-005",
  catalogNumber: 5,
  name: "Ursula",
  version: "Deceiver of All",
  fullName: "Ursula - Deceiver of All",
  versionLabel: "Beta",
  inkType: ["emerald"],
  fourCopyCardNames: ["Ursula - Deceiver of All"],
  reminderText: "(You can have up to 4 copies of Ursula - Deceiver of All in your deck.)",
  text: "Your characters count as having +1 cost for singing songs. Your characters named Ursula count as having +2 cost instead.",
  source: { image: "Ravensburger app catalog image 005 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-005-1",
      type: "static",
      text: "Your characters count as having +1 cost for singing songs.",
      effect: {
        type: "property-modification",
        property: "singer-threshold",
        operation: "add",
        value: "1",
        target: {
          selector: "all",
          count: "all",
          owner: "you",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    },
    {
      id: "coconut-005-2",
      type: "static",
      text: "Your characters named Ursula count as having +2 cost instead.",
      effect: {
        type: "property-modification",
        property: "singer-threshold",
        operation: "add",
        value: "1",
        target: {
          selector: "all",
          count: "all",
          owner: "you",
          zones: ["play"],
          cardTypes: ["character"],
          filter: [{ type: "has-name", name: "Ursula" }],
        },
      },
    },
  ],
};
