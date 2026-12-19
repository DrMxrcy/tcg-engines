import type { CharacterCard } from "@tcg/lorcana-types";
import { oswaldUnpredictableRabbitD23I18n } from "./d23-000-oswald-unpredictable-rabbit.i18n";

// D23 Collection #0 (D23 2027 Gold Membership card, revealed at D23 on
// 2026-11-16). Promo-only: no expansion prints it, so there is no base card to
// copy. Card data as supplied by the owner on 2026-12-19 (no Lorcast or
// LorcanaJSON listing yet).

export const oswaldUnpredictableRabbitD23: CharacterCard = {
  id: "oWr",
  canonicalId: "ci_oWr",
  slug: "lorcana-ci_oWr",
  printings: [
    {
      id: "promo-d23-000",
      artId: "promo-d23-000",
      setCode: "promo",
      collectorNumber: "0",
      rarity: "special",
      imageUrl: "",
    },
  ],
  reprints: ["promo-d23-000"],
  cardType: "character",
  name: "Oswald",
  version: "Unpredictable Rabbit",
  inkType: ["emerald"],
  set: "promo",
  cardNumber: 0,
  rarity: "special",
  cost: 1,
  strength: 1,
  willpower: 3,
  lore: 1,
  inkable: false,
  text: [
    {
      title: "SUDDEN DETOUR",
      description:
        "Once during your turn, you may choose and discard an action card with cost 5 or more. If you do, draw a card and gain 1 lore.",
    },
  ],
  classifications: ["Storyborn", "Hero"],
  abilities: [
    {
      id: "oWr-1",
      name: "SUDDEN DETOUR",
      type: "activated",
      cost: {
        discardCards: 1,
        discardChosen: true,
        discardCardType: "action",
        discardCardMinCost: 5,
      },
      restrictions: [
        {
          type: "once-per-turn",
        },
      ],
      effect: {
        type: "sequence",
        steps: [
          {
            type: "draw",
            amount: 1,
            target: "CONTROLLER",
          },
          {
            type: "gain-lore",
            amount: 1,
            target: "CONTROLLER",
          },
        ],
      },
      text: "SUDDEN DETOUR Once during your turn, you may choose and discard an action card with cost 5 or more. If you do, draw a card and gain 1 lore.",
    },
  ],
  i18n: oswaldUnpredictableRabbitD23I18n,
};
