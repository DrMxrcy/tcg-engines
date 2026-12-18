import type { CharacterCard, ActionCard, ItemCard, LocationCard } from "@tcg/lorcana-types";
import * as characters from "./characters";

// Set 15 holds only promo-only printings so far (Challenge Series 3).
export const all015Cards: (CharacterCard | ActionCard | ItemCard | LocationCard)[] =
  Object.values(characters);

export const all015CardsById: Record<string, CharacterCard | ActionCard | ItemCard | LocationCard> =
  {};
for (const card of all015Cards) {
  all015CardsById[card.id] = card;
}

export * from "./characters";
