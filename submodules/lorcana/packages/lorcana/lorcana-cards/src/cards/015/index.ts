import type { CharacterCard, ActionCard, ItemCard, LocationCard } from "@tcg/lorcana-types";
import * as characters from "./characters";

// Folder 015 ("set15") holds a promo-only card with no base set (Hades - Dark
// Usurper, Challenge Series 3). "set15" is not a LorcanaSetCode and is in no
// format, so the card stays illegal in Core and Infinity. When an official
// Set 15 is released, move this card out of 015 (and re-file its printings).
export const all015Cards: (CharacterCard | ActionCard | ItemCard | LocationCard)[] =
  Object.values(characters);

export const all015CardsById: Record<string, CharacterCard | ActionCard | ItemCard | LocationCard> =
  {};
for (const card of all015Cards) {
  all015CardsById[card.id] = card;
}

export * from "./characters";
