import type { CharacterCard, ActionCard, ItemCard, LocationCard } from "@tcg/lorcana-types";
import * as characters from "./characters";

// Promo-only cards with no base set: no expansion prints them, so they do not
// live in a set folder. Their printings use the set id "promo", which is no
// Lorcana set and in no format, so these cards stay illegal in Core and
// Infinity (Oswald - Unpredictable Rabbit, D23 Collection #0).
export const allPromoCards: (CharacterCard | ActionCard | ItemCard | LocationCard)[] =
  Object.values(characters);

export const allPromoCardsById: Record<
  string,
  CharacterCard | ActionCard | ItemCard | LocationCard
> = {};
for (const card of allPromoCards) {
  allPromoCardsById[card.id] = card;
}

export * from "./characters";
