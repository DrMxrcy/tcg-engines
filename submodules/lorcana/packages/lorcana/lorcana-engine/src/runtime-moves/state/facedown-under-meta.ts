/**
 * Facedown under a card
 *
 * No player can look at a card that is facedown under another card, not even its
 * owner (CR 8.4.2). A faceup card under another card, such as the characters
 * under a shifted character, stays public. Kept free of imports so the core view
 * filter can use it.
 */

/** Whether a card's metadata, for a card under another card, marks it as facedown. */
export function isFacedownUnderCardMeta(meta: unknown): boolean {
  if (typeof meta !== "object" || meta === null) {
    return false;
  }
  const { underFacedown, publicFaceState } = meta as {
    underFacedown?: unknown;
    publicFaceState?: unknown;
  };
  return underFacedown === true || publicFaceState === "faceDown";
}
