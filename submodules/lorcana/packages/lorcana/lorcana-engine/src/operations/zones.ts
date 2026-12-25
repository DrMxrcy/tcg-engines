/**
 * Returns true when `zoneKey` denotes a "play" zone (including sub-zones like
 * `play:locations`). Use when the caller has already fetched the zoneKey to
 * avoid a redundant zone read and a possible inconsistency between the
 * condition and a snapshot of the zoneKey value.
 */
export function isPlayZoneKey(zoneKey: string | undefined): zoneKey is string {
  return typeof zoneKey === "string" && (zoneKey === "play" || zoneKey.startsWith("play:"));
}

/**
 * Whether the banish that just took this card from play was replaced, such as by "put them
 * into your inkwell instead": the card isn't banished then, and nothing that happens "when a
 * character is banished" applies (CR 6.5.4, glossary "banished"). A card that goes to its
 * owner's hand was banished: that is how "return to hand when banished" is carried out.
 */
export function isBanishReplaced(
  ctx: { framework: { zones: { getCardZone?: (cardId: string) => string | undefined } } },
  cardId: string,
): boolean {
  const zoneKey = ctx.framework.zones.getCardZone?.(cardId);
  return zoneKey?.startsWith("inkwell:") === true || zoneKey?.startsWith("deck:") === true;
}

/**
 * Returns true when the card is in any "play" zone (including sub-zones like
 * `play:locations`). Three move files previously inlined this check.
 */
export function isCardInPlayZone(
  ctx: { framework: { zones: { getCardZone: (cardId: string) => string | undefined } } },
  cardId: string,
): boolean {
  return isPlayZoneKey(ctx.framework.zones.getCardZone(cardId));
}
