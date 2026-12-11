import { describe, expect, it } from "bun:test";
import { LORCANA_FORMATS, validateDeckForFormat } from "@tcg/lorcana-types";
import { getLorcanaCardFormatLookup } from "../../../../../lorcana-server-adapter/src/card-format-lookup";
import { microbots } from "../../006/items/167-microbots";
import { theGlassSlipper } from "../../007/items/044-the-glass-slipper";
import { theGlassSlipperEnchanted } from "../../007/items/208-the-glass-slipper-enchanted";
import { christopherRobinHunnySage } from "../../013/characters/061-christopher-robin-hunny-sage";
import { tiggerHunnyBarbarian } from "../../013/characters/126-tigger-hunny-barbarian";
import { owlHunnyRanger } from "../../013/characters/185-owl-hunny-ranger";
import { pigletHunnyMageApprentice } from "../../013/characters/154-piglet-hunny-mage-apprentice";
import { winnieThePoohHunnyArchmage } from "../../013/characters/040-winnie-the-pooh-hunny-archmage";

// Deck validation as the app/server would run it: real adapter lookup + real validateDeckForFormat.
const lookup = getLorcanaCardFormatLookup();
const fmt = LORCANA_FORMATS.infinity;
const rule = (cards: { cardId: string; quantity: number }[], kind: string) =>
  validateDeckForFormat(cards, lookup, fmt).rules.find((r) => r.kind === kind)!;

describe("BUG-36 deck-building abilities", () => {
  it("CONTROL: lookup resolves the real cards; an ordinary card is capped at 4", () => {
    expect(lookup(microbots.id)?.fullName).toContain("Microbots");
    const r = rule([{ cardId: winnieThePoohHunnyArchmage.id, quantity: 5 }], "CARD_QUANTITY");
    expect(r.passed).toBe(false);
    expect(rule([{ cardId: winnieThePoohHunnyArchmage.id, quantity: 4 }], "CARD_QUANTITY").passed).toBe(true);
  });

  it("Microbots: 12 copies are legal (any number)", () => {
    const r = rule([{ cardId: microbots.id, quantity: 12 }], "CARD_QUANTITY");
    expect(r.message).toBeDefined();
    expect(r.passed).toBe(true);
  });

  it("The Glass Slipper: 2 legal, 3 (any mix of printings) illegal", () => {
    expect(rule([{ cardId: theGlassSlipper.id, quantity: 2 }], "CARD_QUANTITY").passed).toBe(true);
    expect(rule([{ cardId: theGlassSlipper.id, quantity: 3 }], "CARD_QUANTITY").passed).toBe(false);
    const mix = [
      { cardId: theGlassSlipper.id, quantity: 2 },
      { cardId: theGlassSlipperEnchanted.id, quantity: 1 },
    ];
    expect(rule(mix, "CARD_QUANTITY").passed).toBe(false);
  });

  it("Christopher Robin - Hunny Sage: other Hunny characters of any ink are allowed", () => {
    // CONTROL: without Hunny Sage, 4 Hunny characters of 4 different inks exceed 2 inks.
    const noSage = [tiggerHunnyBarbarian, owlHunnyRanger, pigletHunnyMageApprentice, winnieThePoohHunnyArchmage].map((c) => ({ cardId: c.id, quantity: 1 }));
    expect(rule(noSage, "INK_TYPES").passed).toBe(false);
    // With Hunny Sage (amethyst + sapphire) the Hunny characters of ruby/steel must not count.
    const withSage = [christopherRobinHunnySage, tiggerHunnyBarbarian, owlHunnyRanger, pigletHunnyMageApprentice, winnieThePoohHunnyArchmage].map((c) => ({ cardId: c.id, quantity: 1 }));
    const r = rule(withSage, "INK_TYPES");
    expect(r.message).toBeDefined();
    expect(r.passed).toBe(true);
  });
});
