import type { CoconutDefinition } from "./types";

export const dumboNinthWonderOfTheUniverseCoconut: CoconutDefinition = {
  id: "coconut-018",
  catalogNumber: 18,
  name: "Dumbo",
  version: "Ninth Wonder of the Universe",
  fullName: "Dumbo - Ninth Wonder of the Universe",
  versionLabel: "Beta",
  inkType: ["amethyst"],
  fourCopyCardNames: ["Dumbo - Ninth Wonder of the Universe"],
  reminderText:
    "(You can have up to 4 copies of Dumbo - Ninth Wonder of the Universe in your deck.)",
  text: "You may use the {E} abilities of your characters the turn they're played.",
  source: { image: "Ravensburger app catalog image 018 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-018-1",
      type: "static",
      text: "You may use the {E} abilities of your characters the turn they're played.",
      effect: {
        type: "restriction",
        restriction: "can-use-exert-abilities-turn-played",
        target: "YOUR_CHARACTERS",
      },
    },
  ],
};
