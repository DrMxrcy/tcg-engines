import type { ZoneCardIndexEntry, ZoneRevealWindow } from "./types";

/**
 * Whether a reveal window still covers a card, given the current card index.
 * A card bound to the zone it was revealed in (revealedInZone) stops being
 * covered as soon as the index no longer places it in that zone, whatever path
 * moved it, so callers must pass the index of the state being projected.
 */
export function revealWindowCoversCard(
  reveal: ZoneRevealWindow,
  cardId: string,
  cardIndex: Readonly<Record<string, ZoneCardIndexEntry | undefined>>,
): boolean {
  if (!reveal.cardIDs.includes(cardId)) {
    return false;
  }
  const revealedInZone = reveal.revealedInZone?.[cardId];
  return revealedInZone === undefined || cardIndex[cardId]?.zoneKey === revealedInZone;
}
