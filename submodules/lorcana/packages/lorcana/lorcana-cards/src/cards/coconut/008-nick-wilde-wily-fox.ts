import type { CoconutDefinition } from "./types";

export const nickWildeWilyFoxCoconut: CoconutDefinition = {
  id: "coconut-008",
  catalogNumber: 8,
  name: "Nick Wilde",
  version: "Wily Fox",
  fullName: "Nick Wilde - Wily Fox",
  versionLabel: "Beta",
  inkType: ["sapphire"],
  // "You can have up to 4 copies of an item card named Pawpsicle in your deck." (Q11 correction)
  fourCopyCardNames: ["Nick Wilde - Wily Fox", "Pawpsicle"],
  reminderText: "(You can have up to 4 copies of Nick Wilde - Wily Fox in your deck.)",
  text: "You can have up to 4 copies of an item card named Pawpsicle in your deck.\nOnce during your turn, you may banish 4 of your items. If you do, gain 4 lore.",
  source: { image: "Ravensburger app catalog image 008 (footer Beta)", checkedOn: "2026-12-21" },
  abilities: [
    {
      // Used like an activated ability (ruling Q15). Banishing 4 items is what
      // "if you do" checks: with fewer than 4 items it can't be done, so no lore
      // (CR 6.1.5.1, ruling Q11).
      id: "coconut-008-1",
      type: "activated",
      text: "Once during your turn, you may banish 4 of your items. If you do, gain 4 lore.",
      cost: { banishItem: 4 },
      restrictions: [{ type: "once-per-turn" }],
      effect: { type: "gain-lore", amount: 4, target: "CONTROLLER" },
    },
  ],
};
