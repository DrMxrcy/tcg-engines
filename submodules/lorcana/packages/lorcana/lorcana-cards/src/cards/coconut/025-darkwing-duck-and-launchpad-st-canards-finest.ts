import type { CoconutDefinition } from "./types";

export const darkwingDuckAndLaunchpadStCanardsFinestCoconut: CoconutDefinition = {
  id: "coconut-025",
  catalogNumber: 25,
  name: "Darkwing Duck & Launchpad",
  version: "St. Canard's Finest",
  fullName: "Darkwing Duck & Launchpad - St. Canard's Finest",
  versionLabel: "Beta 2",
  inkType: ["sapphire", "steel"],
  fourCopyCardNames: ["Darkwing Duck & Launchpad - St. Canard's Finest"],
  reminderText:
    "(You can have up to 4 copies of Darkwing Duck & Launchpad - St. Canard's Finest in your deck.)",
  text: "During your turn, whenever an opposing character is banished in a challenge, gain 1 lore. If they were a Villain character, gain 3 lore instead.",
  source: { image: "Ravensburger app catalog image 025 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      id: "coconut-025-1",
      type: "triggered",
      text: "During your turn, whenever an opposing character is banished in a challenge, gain 1 lore. If they were a Villain character, gain 3 lore instead.",
      trigger: {
        event: "banish",
        on: { controller: "opponent", cardType: "character" },
        timing: "whenever",
        restrictions: [{ type: "during-turn", whose: "your" }, { type: "in-challenge" }],
      },
      effect: {
        type: "conditional",
        condition: {
          type: "target-query",
          query: {
            selector: "all",
            reference: "trigger-subject",
            filters: [{ type: "has-classification", classification: "Villain" }],
          },
        },
        then: { type: "gain-lore", amount: 3, target: "CONTROLLER" },
        else: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    },
  ],
};
