import type { CoconutDefinition } from "./types";

export const arielSpectacularSingerCoconut: CoconutDefinition = {
  id: "coconut-002",
  catalogNumber: 2,
  name: "Ariel",
  version: "Spectacular Singer",
  fullName: "Ariel - Spectacular Singer",
  versionLabel: "Beta",
  inkType: ["amber"],
  fourCopyCardNames: ["Ariel - Spectacular Singer"],
  reminderText: "(You can have up to 4 copies of Ariel - Spectacular Singer in your deck.)",
  text: "Whenever a Princess character of yours sings a song, gain lore equal to her {L}.",
  source: { image: "Ravensburger app catalog image 002 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-002-1",
      type: "triggered",
      text: "Whenever a Princess character of yours sings a song, gain lore equal to her {L}.",
      trigger: {
        event: "sing",
        on: { controller: "you", cardType: "character", classification: "Princess" },
        timing: "whenever",
      },
      effect: {
        type: "gain-lore",
        amount: { type: "lore-value-of", target: { ref: "trigger-subject" } },
        target: "CONTROLLER",
      },
    },
  ],
};
