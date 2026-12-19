import { normalizeCardName } from "../../../card-utils";

/**
 * Groups of hand cards that can pay a "reveal N cards" cost.
 *
 * With `requireSameName`, a card counts under every name it has (`getNames`, normally
 * `getCardNameVariants`: printed name, name aliases and both halves of a two-part name,
 * CR 5.2.6.1). So Winnie the Pooh & Piglet - Hunny Mages shares a name with a Piglet card
 * and with a Winnie the Pooh card (Hyperia City release notes, Merlin's Wand).
 */
export function getRevealCardCostCandidateGroups<TCardId extends string>(
  handCards: readonly TCardId[],
  count: number,
  requireSameName: boolean,
  getNames: (cardId: TCardId) => readonly string[],
): TCardId[][] {
  if (!requireSameName) return handCards.length >= count ? [[...handCards]] : [];
  const groups = new Map<string, TCardId[]>();
  for (const cardId of handCards) {
    const names = new Set(getNames(cardId).map(normalizeCardName));
    for (const name of names) {
      if (!name) continue;
      const group = groups.get(name) ?? [];
      group.push(cardId);
      groups.set(name, group);
    }
  }
  // Cards that share several names (two Hunny Mages) would repeat the same group.
  const seen = new Set<string>();
  return [...groups.values()].filter((group) => {
    if (group.length < count) return false;
    const key = group.join("\u0000");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * The revealed card that names what the cards share: the one with the fewest names, so
 * Hunny Mages revealed with a Piglet card yields "Piglet", not "Winnie the Pooh & Piglet".
 */
export function getRevealedSameNameCard<TCardId extends string>(
  revealedCards: readonly TCardId[],
  getNames: (cardId: TCardId) => readonly string[],
): TCardId | undefined {
  let chosen: TCardId | undefined;
  let chosenNameCount = Number.POSITIVE_INFINITY;
  for (const cardId of revealedCards) {
    const nameCount = getNames(cardId).length;
    if (nameCount < chosenNameCount) {
      chosen = cardId;
      chosenNameCount = nameCount;
    }
  }
  return chosen;
}
