import type { ActionCard } from "@tcg/lorcana-types";
import { teethAndAmbitionsI18n } from "./130-teeth-and-ambitions.i18n";

export const teethAndAmbitions: ActionCard = {
  id: "4lC",
  canonicalId: "ci_4lC",
  slug: "lorcana-ci_4lC",
  printings: [
    {
      id: "set2-130",
      artId: "set2-130",
      setCode: "set2",
      collectorNumber: "130",
      rarity: "rare",
      imageUrl: "",
    },
  ],
  reprints: ["set2-130"],
  cardType: "action",
  name: "Teeth and Ambitions",
  inkType: ["ruby"],
  franchise: "Lion King",
  set: "002",
  cardNumber: 130,
  rarity: "rare",
  cost: 2,
  inkable: true,
  externalIds: {
    lorcast: "crd_5fede8ed6d6845b7be83496ccb0fb2f8",
    tcgPlayer: "527248",
  },
  text: "Deal 2 damage to chosen character of yours to deal 2 damage to another chosen character.",
  actionSubtype: "song",
  abilities: [
    {
      type: "action",
      // "[A] to [B]" (CR 6.1.5.1): without the damage, the rest does not happen. Resist lowering
      // it to 0 still deals it (CR 1.9.5); preventing or replacing it does not.
      effect: {
        type: "conditional",
        condition: {
          type: "has-character-count",
          controller: "you",
          comparison: "greater-or-equal",
          count: 1,
        },
        then: {
          type: "sequence",
          sequential: true,
          steps: [
            {
              amount: 2,
              type: "deal-damage",
              target: "CHOSEN_CHARACTER_OF_YOURS",
            },
            {
              amount: 2,
              type: "deal-damage",
              target: {
                selector: "chosen",
                count: 1,
                owner: "any",
                zones: ["play"],
                cardTypes: ["character"],
                requireDifferentTargets: true,
              },
            },
          ],
        },
      },
    },
  ],
  i18n: teethAndAmbitionsI18n,
};
