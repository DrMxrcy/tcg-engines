/**
 * Catalog integrity: verifies that every TypeScript card file's `id` field
 * matches the data module's derived printing lookup.
 *
 * Why this test exists: package card files are the runtime source of truth.
 * If card files or auxiliary lookup data drift, deck import and art-selection
 * flows can substitute the wrong short IDs.
 */

import { describe, expect, it } from "bun:test";
import type { ScryEffect } from "@tcg/lorcana-types";
import { canonicalCardsByPrintingId, cardsAuxKv } from "../data";
import { getAllCards } from "./index";

/** Derive the printing lookup key from a runtime card's metadata. */
function printingKey(card: { set: string; cardNumber: number; specialRarity?: string }): string {
  const setNum = parseInt(card.set, 10);
  const cardNum = String(card.cardNumber).padStart(3, "0");
  const base = `set${setNum}-${cardNum}`;
  return card.specialRarity ? `${base}-${card.specialRarity}` : base;
}

describe("catalog integrity", () => {
  it("every card id matches the derived printing lookup", async () => {
    const allCards = await getAllCards();
    const mismatches: string[] = [];

    for (const card of allCards) {
      const key =
        Object.entries(cardsAuxKv.printingIdToShortId).find(
          ([, shortId]) => shortId === card.id,
        )?.[0] ?? printingKey(card);
      const entry = canonicalCardsByPrintingId[key];
      if (!entry) {
        mismatches.push(`${key} "${card.name}": missing from derived lookup`);
        continue;
      }

      if (entry.id !== card.id) {
        mismatches.push(
          `${key} "${card.name}": TypeScript id="${card.id}", derived lookup says "${entry.id}"`,
        );
      }
    }

    expect(mismatches).toEqual([]);
  });

  it("a card that reveals the top of the deck shows it to everyone, and keeps a forced card", async () => {
    const scries = (value: unknown): ScryEffect[] =>
      Array.isArray(value)
        ? value.flatMap(scries)
        : value && typeof value === "object"
          ? [
              ...((value as { type?: unknown }).type === "scry" ? [value as ScryEffect] : []),
              ...Object.values(value).flatMap(scries),
            ]
          : [];
    const hidden: string[] = [];
    const avoidable: string[] = [];
    let checked = 0;
    for (const card of await getAllCards()) {
      for (const ability of (card.abilities ?? []) as { text?: string }[]) {
        const text = ability.text ?? "";
        if (!/reveals? the top/i.test(text)) continue;
        for (const scry of scries(ability)) {
          checked++;
          if (!scry.revealAll) hidden.push(card.id);
          const hand = scry.destinations?.find((destination) => destination.zone === "hand");
          const mayTake = /may put [^.]* into (your|their) hand/i.test(text);
          if (hand && !mayTake && !hand.remainder && !hand.min) avoidable.push(card.id);
        }
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect({ hidden, avoidable }).toEqual({ hidden: [], avoidable: [] });
  });

  it("no two cards share the same id", async () => {
    const allCards = await getAllCards();
    const seen = new Map<string, string>();
    const duplicates: string[] = [];

    for (const card of allCards) {
      const prev = seen.get(card.id);
      if (prev !== undefined) {
        duplicates.push(`id "${card.id}" used by "${prev}" and "${card.name}"`);
      } else {
        seen.set(card.id, card.name);
      }
    }

    expect(duplicates).toEqual([]);
  });

  // Catches regressions where special printings are generated without enough identity
  // to distinguish them from the base collector number.
  it("no two cards share the same printing id", async () => {
    const allCards = await getAllCards();
    const seen = new Map<string, { id: string; name: string }>();
    const duplicates: string[] = [];

    for (const card of allCards) {
      for (const printing of card.printings) {
        const prev = seen.get(printing.id);
        if (prev !== undefined) {
          duplicates.push(
            `printing "${printing.id}" shared by "${prev.name}" [${prev.id}] and "${card.name}" [${card.id}]`,
          );
        } else {
          seen.set(printing.id, { id: card.id, name: card.name });
        }
      }
    }

    expect(duplicates).toEqual([]);
  });
});
