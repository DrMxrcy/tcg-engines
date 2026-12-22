import type { CoconutDefinition } from "./types";

export const scroogeMcduckReformedEbenezerCoconut: CoconutDefinition = {
  id: "coconut-031",
  catalogNumber: 31,
  name: "Scrooge McDuck",
  version: "Reformed Ebenezer",
  fullName: "Scrooge McDuck - Reformed Ebenezer",
  versionLabel: "Beta 3",
  inkType: ["sapphire"],
  fourCopyCardNames: ["Scrooge McDuck - Reformed Ebenezer"],
  reminderText: "(You can have up to 4 copies of Scrooge McDuck - Reformed Ebenezer in your deck.)",
  text: "If a player would put a facedown card from under a character or location into their discard, they may put it into their hand instead.",
  source: {
    image:
      "RAV_Lukas post of 2026-12-18 in the official Discord, Scrooge McDuck image (footer Beta 3)",
    checkedOn: "2026-12-21",
  },
  abilities: [
    {
      id: "coconut-031-1",
      type: "static",
      text: "If a player would put a facedown card from under a character or location into their discard, they may put it into their hand instead.",
      effect: { type: "facedown-under-cards-to-hand" },
    },
  ],
};
