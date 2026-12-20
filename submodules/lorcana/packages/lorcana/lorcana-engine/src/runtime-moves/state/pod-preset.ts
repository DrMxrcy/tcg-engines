/**
 * Pod preset
 *
 * A pod is a 3-4 player game (Comprehensive Rules 9.1) played with the normal
 * rules of a two-player game (CR 9.2):
 *
 * - Decks: Core Constructed or Infinity (the deck formats in
 *   `@tcg/lorcana-types` `validate-deck`). The engine does not check decks;
 *   the caller validates each deck against one of {@link LORCANA_POD_PRESET}'s
 *   `deckFormatIds` before seating it.
 * - Lore to win: 20 (CR 1.8.1.1), so the preset adds no match rule options and
 *   a pod stores exactly the state of a normal game with 3-4 seats.
 * - Starting player: chosen at random (CR 2.2.1.1), from the match seed so a
 *   replay with the same seed picks the same player. Turn order then runs
 *   clockwise through the seats from the starting player (CR 2.1.3).
 * - Lore ties: when several players reach 20 lore in the same game state check,
 *   results occur in turn order from the active player (CR 1.8.4), so the active
 *   player wins; see `checkLoreWinCondition`.
 *
 * Coconut rules are not part of this preset.
 */

import { DEFAULT_LORE_TO_WIN } from "./game-state-check";

/** Deck formats a pod accepts (ids of `@tcg/lorcana-types` `DeckFormatId`). */
export type LorcanaPodDeckFormatId = "core-constructed" | "infinity";

/** The pod preset: Core or Infinity decks, 20 lore, 3-4 seats, random starting player. */
export const LORCANA_POD_PRESET = Object.freeze({
  id: "pod",
  label: "Pod",
  deckFormatIds: Object.freeze([
    "core-constructed",
    "infinity",
  ]) as readonly LorcanaPodDeckFormatId[],
  minSeats: 3,
  maxSeats: 4,
  loreToWin: DEFAULT_LORE_TO_WIN,
  startingPlayer: "random",
} as const);

/** Whether a deck format may be used in a pod. */
export function isLorcanaPodDeckFormat(formatId: string): formatId is LorcanaPodDeckFormatId {
  return (LORCANA_POD_PRESET.deckFormatIds as readonly string[]).includes(formatId);
}

/** FNV-1a 32-bit hash of a string. */
function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Check a pod's seats: {@link LORCANA_POD_PRESET} `minSeats` to `maxSeats`
 * distinct ids, in turn order.
 *
 * @throws Error when there are too few or too many seats, or a seat repeats.
 */
export function validateLorcanaPodSeats(playerIds: readonly string[]): void {
  const { minSeats, maxSeats } = LORCANA_POD_PRESET;
  if (playerIds.length < minSeats || playerIds.length > maxSeats) {
    throw new Error(
      `Pod preset: a pod has ${minSeats} to ${maxSeats} seats, got ${playerIds.length}`,
    );
  }
  if (new Set(playerIds).size !== playerIds.length) {
    throw new Error(`Pod preset: seat ids must be distinct, got [${playerIds.join(", ")}]`);
  }
}

/**
 * The pod's starting player (CR 2.2.1.1), picked at random from the seats with
 * the match seed: the same seed and seats always give the same player.
 *
 * @throws Error when the seats are not a valid pod (see {@link validateLorcanaPodSeats}).
 */
export function pickLorcanaPodStartingPlayer(seed: string, playerIds: readonly string[]): string {
  validateLorcanaPodSeats(playerIds);
  return playerIds[hashSeed(`pod-starting-player:${seed}`) % playerIds.length]!;
}
