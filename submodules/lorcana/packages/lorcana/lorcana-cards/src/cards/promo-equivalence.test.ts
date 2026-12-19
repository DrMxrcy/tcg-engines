import { describe, expect, it } from "bun:test";
import { allCards } from "./catalog-data";

/**
 * A promo is a reprint: it plays exactly as its base card. Every card with
 * rarity "special" (promos and challenge promos) must have a non-promo card of
 * the same name and version, and equal one of them in stats, keywords and
 * abilities, and in its rules text.
 */

type Card = (typeof allCards)[number];

// Printings named differently from their base card. Vaiana is the European
// name of Moana; P2 #26 was printed in English under both names.
const BASE_NAME: Record<string, string> = { Vaiana: "Moana" };

// Promo ids whose abilities differ from the base on purpose or are tracked
// elsewhere. Keep this list empty unless a difference is intended.
const KNOWN_ABILITY_DRIFT: Record<string, string> = {
  // Pocahontas - Guiding the Tribe (PD1 #3): fixed on
  // fix/lorcana-pocahontas-pd1-cost-exactly-one.
  "4vv": "pd1-003 cost restriction",
};

// Promo-only cards: no expansion prints them, so they have no base card.
const PROMO_ONLY: Record<string, string> = {
  hDu: "Hades - Dark Usurper (C3 #28a, #28b, #29)",
  oWr: "Oswald - Unpredictable Rabbit (D23 Collection #0)",
};

const PLAY_FIELDS = [
  "cardType",
  "cost",
  "strength",
  "willpower",
  "lore",
  "moveCost",
  "inkType",
  "inkable",
  "classifications",
  "vanilla",
  "abilities",
] as const;

const nameKey = (card: Card) =>
  `${BASE_NAME[card.name] ?? card.name} - ${"version" in card ? (card.version ?? "") : ""}`;
const pick = (card: Card, fields: readonly string[]) =>
  JSON.stringify(fields.map((field) => (card as unknown as Record<string, unknown>)[field]));

const promos = allCards.filter((card) => card.rarity === "special" && !(card.id in PROMO_ONLY));
const basesByName = new Map<string, Card[]>();
for (const card of allCards) {
  if (card.rarity === "special") continue;
  const key = nameKey(card);
  basesByName.set(key, [...(basesByName.get(key) ?? []), card]);
}

describe("promo reprints equal their base card", () => {
  it("finds the promos", () => {
    expect(promos.length).toBeGreaterThanOrEqual(182);
  });

  it("keeps promo-only cards free of a base card", () => {
    for (const id of Object.keys(PROMO_ONLY)) {
      const card = allCards.find((candidate) => candidate.id === id);
      expect(card?.rarity).toBe("special");
      expect(basesByName.get(nameKey(card!)) ?? []).toEqual([]);
    }
  });

  for (const promo of promos) {
    it(`${nameKey(promo)} (${promo.id})`, () => {
      const bases = basesByName.get(nameKey(promo)) ?? [];
      expect(bases.length).toBeGreaterThan(0);
      if (!(promo.id in KNOWN_ABILITY_DRIFT)) {
        expect(bases.map((base) => pick(base, PLAY_FIELDS))).toContain(pick(promo, PLAY_FIELDS));
      }
      expect(bases.map((base) => JSON.stringify(base.text))).toContain(JSON.stringify(promo.text));
    });
  }
});
