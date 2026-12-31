import { describe, expect, it } from "bun:test";
import {
  COCONUT_FORMAT,
  LORCANA_FORMATS,
  getDeckFormats,
  validateCoconutDeck,
  validateDeck,
  type CardFormatData,
  type CoconutDeckInput,
  type DeckCard,
  type LorcanaSetCode,
} from "./validate-deck";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STITCH = "Stitch - Rock Star";

function card(id: string, overrides?: Partial<CardFormatData>): CardFormatData {
  return {
    canonicalId: `ci_${id}`,
    fullName: `Test Card ${id}`,
    sets: ["SSK"] as LorcanaSetCode[],
    inkTypes: ["amber"],
    ...overrides,
  };
}

/** 56 distinct amber singletons plus 4 copies of the linked card = 60 cards. */
function baseCards(): Record<string, CardFormatData> {
  const cards: Record<string, CardFormatData> = {
    stitch: card("stitch", { fullName: STITCH }),
  };
  for (let i = 0; i < 56; i++) {
    cards[`s${i}`] = card(`s${i}`);
  }
  return cards;
}

function baseDeck(): DeckCard[] {
  const deck: DeckCard[] = [{ cardId: "stitch", quantity: 4 }];
  for (let i = 0; i < 56; i++) {
    deck.push({ cardId: `s${i}`, quantity: 1 });
  }
  return deck;
}

/** Replace the last `count` singletons with the given entries (keeps the deck at 60). */
function swapIn(deck: DeckCard[], entries: DeckCard[]): DeckCard[] {
  const removed = entries.reduce((sum, e) => sum + e.quantity, 0);
  return [...deck.slice(0, deck.length - removed), ...entries];
}

const stitchCoconut: CoconutDeckInput = {
  inkTypes: ["amber"],
  fourCopyCardNames: [STITCH],
};

function rule(result: ReturnType<typeof validateCoconutDeck>, kind: string) {
  return result.rules.find((r) => r.kind === kind);
}

function lookupOf(cards: Record<string, CardFormatData>) {
  return (id: string) => cards[id];
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("validateCoconutDeck", () => {
  it("accepts 60 cards: 4 of the linked card, the rest singleton, Coconut ink", () => {
    const result = validateCoconutDeck(baseDeck(), lookupOf(baseCards()), stitchCoconut);
    expect(result.formatId).toBe("coconut");
    expect(result.valid).toBe(true);
    expect(result.rules.map((r) => r.kind)).toEqual([
      "DECK_SIZE",
      "INK_TYPES",
      "CARD_QUANTITY",
      "CARD_SET",
      "BANNED_CARD",
    ]);
  });

  describe("deck size", () => {
    it("rejects 59 cards", () => {
      const result = validateCoconutDeck(
        baseDeck().slice(0, -1),
        lookupOf(baseCards()),
        stitchCoconut,
      );
      expect(result.valid).toBe(false);
      expect(rule(result, "DECK_SIZE")?.details).toEqual({
        type: "DECK_SIZE",
        count: 59,
        minimum: 60,
      });
    });

    it("accepts more than 60 cards", () => {
      const cards = { ...baseCards(), extra: card("extra") };
      const deck = [...baseDeck(), { cardId: "extra", quantity: 1 }];
      expect(validateCoconutDeck(deck, lookupOf(cards), stitchCoconut).valid).toBe(true);
    });
  });

  describe("copy limits", () => {
    it("rejects a 5th copy of the linked card", () => {
      const deck = baseDeck().map((c) => (c.cardId === "stitch" ? { ...c, quantity: 5 } : c));
      const result = validateCoconutDeck(deck, lookupOf(baseCards()), stitchCoconut);
      expect(rule(result, "CARD_QUANTITY")?.passed).toBe(false);
      expect(rule(result, "CARD_QUANTITY")?.details).toEqual({
        type: "CARD_QUANTITY",
        cards: [{ publicId: "stitch", fullName: STITCH, sets: ["SSK"], quantity: 5, maximum: 4 }],
      });
    });

    it("rejects 2 copies of any other card (singleton)", () => {
      const deck = swapIn(baseDeck(), [{ cardId: "s0", quantity: 1 }]);
      const result = validateCoconutDeck(deck, lookupOf(baseCards()), stitchCoconut);
      expect(rule(result, "CARD_QUANTITY")?.passed).toBe(false);
      expect(rule(result, "CARD_QUANTITY")?.message).toContain(
        "Test Card s0: 2 copies (maximum 1)",
      );
    });

    it("rejects 4 copies of a card the Coconut does not name", () => {
      const coconut: CoconutDeckInput = {
        inkTypes: ["amber"],
        fourCopyCardNames: ["Other - Card"],
      };
      const result = validateCoconutDeck(baseDeck(), lookupOf(baseCards()), coconut);
      expect(rule(result, "CARD_QUANTITY")?.passed).toBe(false);
    });

    it("counts printings with the same full name together", () => {
      const cards = { ...baseCards(), stitchPromo: card("stitchPromo", { fullName: STITCH }) };
      const fourSplit = baseDeck().map((c) => (c.cardId === "stitch" ? { ...c, quantity: 3 } : c));
      fourSplit.push({ cardId: "stitchPromo", quantity: 1 });
      expect(validateCoconutDeck(fourSplit, lookupOf(cards), stitchCoconut).valid).toBe(true);

      const fiveSplit = [
        ...fourSplit.filter((c) => c.cardId !== "s55"),
        { cardId: "stitchPromo", quantity: 1 },
      ];
      expect(
        rule(validateCoconutDeck(fiveSplit, lookupOf(cards), stitchCoconut), "CARD_QUANTITY")
          ?.passed,
      ).toBe(false);
    });

    it("compares names without case, accents or apostrophe style", () => {
      const cards = {
        ...baseCards(),
        stitch: card("stitch", { fullName: "Té Kā - The King's Own" }),
        other: card("other", { fullName: "te ka - the king’s own" }),
      };
      const coconut: CoconutDeckInput = {
        inkTypes: ["amber"],
        fourCopyCardNames: ["Te Ka - The King’s Own"],
      };
      expect(validateCoconutDeck(baseDeck(), lookupOf(cards), coconut).valid).toBe(true);

      const five = swapIn(baseDeck(), [{ cardId: "other", quantity: 1 }]);
      expect(
        rule(validateCoconutDeck(five, lookupOf(cards), coconut), "CARD_QUANTITY")?.passed,
      ).toBe(false);
    });

    it("accepts an item as the linked card (The Black Cauldron)", () => {
      const cards = {
        ...baseCards(),
        stitch: card("stitch", { fullName: "The Black Cauldron", cardType: "item" }),
      };
      const coconut: CoconutDeckInput = {
        inkTypes: ["amber"],
        fourCopyCardNames: ["The Black Cauldron"],
      };
      expect(validateCoconutDeck(baseDeck(), lookupOf(cards), coconut).valid).toBe(true);
    });

    it("allows 4 of an extra card the Coconut names (Nick Wilde: Pawpsicle)", () => {
      const cards = {
        ...baseCards(),
        paw: card("paw", { fullName: "Pawpsicle", cardType: "item" }),
      };
      const deck = swapIn(baseDeck(), [{ cardId: "paw", quantity: 4 }]);
      const nick: CoconutDeckInput = {
        inkTypes: ["amber"],
        fourCopyCardNames: [STITCH, "Pawpsicle"],
      };
      expect(validateCoconutDeck(deck, lookupOf(cards), nick).valid).toBe(true);
      // Without the grant, Pawpsicle is singleton.
      expect(
        rule(validateCoconutDeck(deck, lookupOf(cards), stitchCoconut), "CARD_QUANTITY")?.passed,
      ).toBe(false);
    });

    it("keeps a card's own copy permission above the singleton rule (Microbots)", () => {
      const cards = {
        ...baseCards(),
        micro: card("micro", { fullName: "Microbots", cardCopyLimit: "no-limit" }),
      };
      const deck = swapIn(baseDeck(), [{ cardId: "micro", quantity: 5 }]);
      expect(validateCoconutDeck(deck, lookupOf(cards), stitchCoconut).valid).toBe(true);
    });

    // RAV_Kyle, August 2026: exactly 2 in Coconut too. Plan 397.
    it("needs exactly 2 of The Glass Slipper", () => {
      const cards = {
        ...baseCards(),
        slipper: card("slipper", { fullName: "The Glass Slipper", cardCopyLimit: 2 }),
      };
      for (const quantity of [1, 2, 3]) {
        const deck = swapIn(baseDeck(), [{ cardId: "slipper", quantity }]);
        expect(
          rule(validateCoconutDeck(deck, lookupOf(cards), stitchCoconut), "CARD_QUANTITY")?.passed,
        ).toBe(quantity === 2);
      }
    });
  });

  describe("ink types", () => {
    function withInks(inks: string[]): Record<string, CardFormatData> {
      const cards = baseCards();
      inks.forEach((ink, i) => {
        cards[`s${i}`] = card(`s${i}`, { inkTypes: [ink] });
      });
      return cards;
    }

    it("accepts 3 inks including the Coconut's", () => {
      const result = validateCoconutDeck(
        baseDeck(),
        lookupOf(withInks(["ruby", "steel"])),
        stitchCoconut,
      );
      expect(rule(result, "INK_TYPES")?.passed).toBe(true);
    });

    it("counts the Coconut's ink even when the deck has none of it", () => {
      const cards = withInks(["ruby", "steel", ...Array.from({ length: 54 }, () => "ruby")]);
      cards.stitch = card("stitch", { fullName: STITCH, inkTypes: ["steel"] });
      const coconut: CoconutDeckInput = { inkTypes: ["sapphire"], fourCopyCardNames: [STITCH] };
      expect(
        rule(validateCoconutDeck(baseDeck(), lookupOf(cards), coconut), "INK_TYPES")?.passed,
      ).toBe(true);
      const fourth = withInks([
        "ruby",
        "steel",
        "emerald",
        ...Array.from({ length: 53 }, () => "ruby"),
      ]);
      fourth.stitch = card("stitch", { fullName: STITCH, inkTypes: ["steel"] });
      const result = validateCoconutDeck(baseDeck(), lookupOf(fourth), coconut);
      expect(rule(result, "INK_TYPES")?.passed).toBe(false);
      expect(rule(result, "INK_TYPES")?.details).toEqual({
        type: "INK_TYPES",
        inkTypes: ["sapphire", "steel", "ruby", "emerald"],
        maximum: 3,
      });
    });

    it("rejects a 4th ink", () => {
      const result = validateCoconutDeck(
        baseDeck(),
        lookupOf(withInks(["ruby", "steel", "emerald"])),
        stitchCoconut,
      );
      expect(rule(result, "INK_TYPES")?.passed).toBe(false);
    });

    it("counts both inks of a dual-ink Coconut", () => {
      const dual: CoconutDeckInput = { inkTypes: ["amber", "steel"], fourCopyCardNames: [STITCH] };
      // Deck amber + ruby, Coconut amber/steel: 3 inks.
      expect(
        rule(validateCoconutDeck(baseDeck(), lookupOf(withInks(["ruby"])), dual), "INK_TYPES")
          ?.passed,
      ).toBe(true);
      // Deck amber + ruby + sapphire, Coconut amber/steel: 4 inks.
      expect(
        rule(
          validateCoconutDeck(baseDeck(), lookupOf(withInks(["ruby", "sapphire"])), dual),
          "INK_TYPES",
        )?.passed,
      ).toBe(false);
    });
  });

  describe("legality", () => {
    it("bans Bend to My Will (7l9)", () => {
      const cards = {
        ...baseCards(),
        "7l9": card("7l9", { fullName: "Bend to My Will", sets: ["AZS"] }),
      };
      const deck = swapIn(baseDeck(), [{ cardId: "7l9", quantity: 1 }]);
      const result = validateCoconutDeck(deck, lookupOf(cards), stitchCoconut);
      expect(result.valid).toBe(false);
      expect(rule(result, "BANNED_CARD")?.passed).toBe(false);
      expect(rule(result, "BANNED_CARD")?.message).toBe("Banned in Coconut: Bend to My Will.");
    });

    it("allows Hiram Flaversham and cards from every set", () => {
      const cards = {
        ...baseCards(),
        LsX: card("LsX", { fullName: "Hiram Flaversham - Toymaker", sets: ["ROF"] }),
        tfc: card("tfc", { sets: ["TFC"] }),
        latest: card("latest", { sets: ["014"] }),
      };
      const deck = swapIn(baseDeck(), [
        { cardId: "LsX", quantity: 1 },
        { cardId: "tfc", quantity: 1 },
        { cardId: "latest", quantity: 1 },
      ]);
      expect(validateCoconutDeck(deck, lookupOf(cards), stitchCoconut).valid).toBe(true);
      expect(COCONUT_FORMAT.allowedSets).toEqual(LORCANA_FORMATS.infinity.allowedSets);
      expect(COCONUT_FORMAT.bannedCardIds).toEqual(["7l9"]);
    });
  });

  it("leaves the other formats out of Coconut (default validateDeck unchanged)", () => {
    expect(Object.keys(LORCANA_FORMATS)).not.toContain("coconut");
    const results = validateDeck(baseDeck(), lookupOf(baseCards()));
    expect(results.map((r) => r.formatId)).toEqual(Object.keys(LORCANA_FORMATS) as never);
    expect(getDeckFormats(baseDeck(), lookupOf(baseCards()))).not.toContain("coconut" as never);
  });
});
