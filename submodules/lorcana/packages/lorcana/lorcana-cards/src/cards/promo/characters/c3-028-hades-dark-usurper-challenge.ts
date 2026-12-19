import type { CharacterCard } from "@tcg/lorcana-types";
import { hadesDarkUsurperC3ChallengeI18n } from "./c3-028-hades-dark-usurper-challenge.i18n";

// Challenge Series 3 promo, printed as C3 #28a, #28b and #29 (one card, three
// arts). Promo-only: no expansion prints it, so there is no base card to copy.

export const hadesDarkUsurperC3Challenge: CharacterCard = {
  id: "hDu",
  canonicalId: "ci_hDu",
  slug: "lorcana-ci_hDu",
  printings: [
    {
      id: "promo-c3-028a-challenge",
      artId: "ci_hDu-challenge-028a",
      setCode: "promo",
      collectorNumber: "28a",
      rarity: "challenge",
      imageUrl: "",
    },
    {
      id: "promo-c3-028b-challenge",
      artId: "ci_hDu-challenge-028b",
      setCode: "promo",
      collectorNumber: "28b",
      rarity: "challenge",
      imageUrl: "",
    },
    {
      id: "promo-c3-029-challenge",
      artId: "ci_hDu-challenge-029",
      setCode: "promo",
      collectorNumber: "29",
      rarity: "challenge",
      imageUrl: "",
    },
  ],
  reprints: ["promo-c3-028a-challenge", "promo-c3-028b-challenge", "promo-c3-029-challenge"],
  cardType: "character",
  name: "Hades",
  version: "Dark Usurper",
  inkType: ["sapphire"],
  franchise: "Hercules",
  set: "promo",
  cardNumber: 28,
  rarity: "special",
  specialRarity: "challenge",
  cost: 8,
  strength: 10,
  willpower: 10,
  lore: 2,
  inkable: true,
  text: [
    {
      title: "ABOVE THE RULES",
      description:
        "Whenever this character quests, you may reveal your inkwell. If you reveal 5 or more Titan character cards with different names, you win the game. Otherwise, exert all cards in your inkwell.",
    },
  ],
  classifications: ["Dreamborn", "Villain", "King", "Deity"],
  abilities: [
    {
      id: "hDu-1",
      name: "ABOVE THE RULES",
      text: "ABOVE THE RULES Whenever this character quests, you may reveal your inkwell. If you reveal 5 or more Titan character cards with different names, you win the game. Otherwise, exert all cards in your inkwell.",
      type: "triggered",
      trigger: {
        event: "quest",
        on: "SELF",
        timing: "whenever",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "sequence",
          steps: [
            {
              type: "reveal-inkwell",
              target: "CONTROLLER",
              visibility: "all",
            },
            {
              type: "conditional",
              condition: {
                type: "target-query",
                query: {
                  selector: "all",
                  owner: "you",
                  zones: ["inkwell"],
                  cardType: "character",
                  filters: [{ type: "has-classification", classification: "Titan" }],
                },
                comparison: { operator: "gte", value: 5 },
                countDistinctNames: true,
              },
              then: { type: "win-game" },
              else: { type: "exert-inkwell", target: "CONTROLLER" },
            },
          ],
        },
      },
    },
  ],
  i18n: hadesDarkUsurperC3ChallengeI18n,
};
