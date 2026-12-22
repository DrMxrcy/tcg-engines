import type { ActionCard, CharacterCard, ItemCard, LocationCard } from "@tcg/lorcana-types";
import { createRecordCardCatalog, type CardCatalog } from "@tcg/shared";
import { getAllCardsByIdSync } from "../sync";
import { coconutEngineCard } from "./coconut-card";
import { allCoconuts } from "./index";

type AnyCard = CharacterCard | ActionCard | ItemCard | LocationCard;

let catalogCache: CardCatalog<AnyCard> | null = null;

/**
 * The card catalog of a match with Coconuts: every card, every Coconut, and the
 * cards Coconuts bring from outside the game. A separate catalog, because a
 * Coconut is not a card of the game (ruling Q1) and must stay out of the normal one.
 */
export function getLorcanaCoconutCardCatalogSync(): CardCatalog<AnyCard> {
  if (catalogCache) return catalogCache;
  const definitions: Record<string, AnyCard> = { ...getAllCardsByIdSync() };
  for (const coconut of allCoconuts) {
    definitions[coconut.id] = coconutEngineCard(coconut);
    for (const card of coconut.collection ?? []) {
      definitions[card.id] = card;
    }
  }
  catalogCache = createRecordCardCatalog("lorcana:cards+coconuts", definitions);
  return catalogCache;
}
