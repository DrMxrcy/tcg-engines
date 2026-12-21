import type { CoconutDefinition } from "./types";

export const peterPanTinkerBellFastFriendsCoconut: CoconutDefinition = {
  id: "coconut-021",
  catalogNumber: 21,
  name: "Peter Pan & Tinker Bell",
  version: "Fast Friends",
  fullName: "Peter Pan & Tinker Bell - Fast Friends",
  versionLabel: "Beta 2",
  inkType: ["amethyst", "ruby"],
  fourCopyCardNames: ["Peter Pan & Tinker Bell - Fast Friends"],
  reminderText:
    "(You can have up to 4 copies of Peter Pan & Tinker Bell - Fast Friends in your deck.)",
  text: "Once during your turn, you may give chosen character Evasive until the start of your next turn. If they already had Evasive, they get +1 {L} until the start of your next turn.",
  source: { image: "Ravensburger app catalog image 021 (footer Beta 2)", checkedOn: "2026-12-21" },
  abilities: [
    {
      // Used like an activated ability (ruling Q15). "Already had" is checked on
      // the chosen character before it gains Evasive.
      id: "coconut-021-1",
      type: "activated",
      text: "Once during your turn, you may give chosen character Evasive until the start of your next turn. If they already had Evasive, they get +1 {L} until the start of your next turn.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "select-target",
            target: "CHOSEN_CHARACTER",
          },
          {
            type: "conditional",
            condition: {
              type: "target-query",
              query: {
                selector: "all",
                reference: "selected-first",
                filters: [{ type: "has-keyword", keyword: "Evasive" }],
              },
              comparison: { operator: "gte", value: 1 },
            },
            then: {
              type: "modify-stat",
              stat: "lore",
              modifier: 1,
              duration: "until-start-of-next-turn",
              target: { reference: "selected-first" },
            },
          },
          {
            type: "gain-keyword",
            keyword: "Evasive",
            duration: "until-start-of-next-turn",
            target: { reference: "selected-first" },
          },
        ],
      },
    },
  ],
};
