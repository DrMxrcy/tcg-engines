/**
 * Coconut preset
 *
 * Format Coconut is a 3-4 player game (Comprehensive Rules 9.1) played with the
 * normal multiplayer rules (CR 9.2) plus each player's Coconut:
 *
 * - Lore to win: 25 instead of 20 ({@link COCONUT_LORE_TO_WIN}), stored as
 *   `matchRules.loreToWin`, so card modifications still apply on top. Ruling
 *   Q7 (roadmap plan 152): a card that sets an absolute 25 changes nothing.
 * - Coconuts: each seat names its Coconut, a card instance from its own cards
 *   map, in `matchRules.coconut`; setup takes it out of the deck into the
 *   player's `command` zone, outside the game (see `coconut-source.ts`).
 * - Decks: Format Coconut (`@tcg/lorcana-types` `validateCoconutDeck`). The
 *   engine does not check decks while playing; a caller with card format data
 *   validates each deck with {@link validateLorcanaCoconutDecks} before seating it.
 * - Starting player: chosen at random from the match seed (CR 2.2.1.1), as in
 *   the pod; the starting player skips their first draw as usual (CR 2.2.3).
 * - Lore ties: when several players reach 25 lore in the same game state check,
 *   results occur in turn order from the active player (CR 1.8.4, ruling Q8), so
 *   the active player wins; see `checkLoreWinCondition`.
 */

import {
  validateCoconutDeck,
  type CardFormatData,
  type CoconutDeckFormatResult,
  type CoconutDeckInput,
  type CoconutFormatId,
  type DeckCard,
} from "@tcg/lorcana-types";
import type { LorcanaMatchRulesInput } from "../../types";
import { pickLorcanaPodStartingPlayer } from "./pod-preset";

/** Lore a player needs to win a Coconut game. */
export const COCONUT_LORE_TO_WIN = 25;

/** The Coconut preset: Coconut decks, 25 lore, 3-4 seats, random starting player, one Coconut per seat. */
export const LORCANA_COCONUT_PRESET = Object.freeze({
  id: "coconut",
  label: "Coconut",
  deckFormatIds: Object.freeze(["coconut"]) as readonly CoconutFormatId[],
  minSeats: 3,
  maxSeats: 4,
  loreToWin: COCONUT_LORE_TO_WIN,
  startingPlayer: "random",
} as const);

/**
 * Check a Coconut game's seats: {@link LORCANA_COCONUT_PRESET} `minSeats` to
 * `maxSeats` distinct ids, in turn order.
 *
 * @throws Error when there are too few or too many seats, or a seat repeats.
 */
export function validateLorcanaCoconutSeats(playerIds: readonly string[]): void {
  const { minSeats, maxSeats } = LORCANA_COCONUT_PRESET;
  if (playerIds.length < minSeats || playerIds.length > maxSeats) {
    throw new Error(
      `Coconut preset: a Coconut game has ${minSeats} to ${maxSeats} seats, got ${playerIds.length}`,
    );
  }
  if (new Set(playerIds).size !== playerIds.length) {
    throw new Error(`Coconut preset: seat ids must be distinct, got [${playerIds.join(", ")}]`);
  }
}

/**
 * The starting player (CR 2.2.1.1), picked at random from the seats with the
 * match seed, the same way as the pod: the same seed and seats always give the
 * same player.
 *
 * @throws Error when the seats are not valid (see {@link validateLorcanaCoconutSeats}).
 */
export function pickLorcanaCoconutStartingPlayer(
  seed: string,
  playerIds: readonly string[],
): string {
  validateLorcanaCoconutSeats(playerIds);
  return pickLorcanaPodStartingPlayer(seed, playerIds);
}

/**
 * The match rules of a Coconut game: 25 lore and each seat's Coconut.
 *
 * @param coconutCardIds - each seat's Coconut card instance id (from that
 *   player's cards map), keyed by player id. Every seat needs one.
 * @param collectionCardIds - cards a seat's Coconut brings from outside the
 *   game (Robin Hood's Robin's Bow), keyed by player id.
 * @throws Error when the seats are not valid, a seat has no Coconut, or a
 *   Coconut names a player who is not seated. Ownership is checked when the
 *   match is created (`validateCoconutRule`).
 */
export function buildLorcanaCoconutMatchRules(
  playerIds: readonly string[],
  coconutCardIds: Readonly<Record<string, string>>,
  collectionCardIds?: Readonly<Record<string, readonly string[]>>,
): LorcanaMatchRulesInput {
  validateLorcanaCoconutSeats(playerIds);
  for (const playerId of Object.keys(coconutCardIds)) {
    if (!playerIds.includes(playerId)) {
      throw new Error(`Coconut preset: ${playerId} has a Coconut but no seat`);
    }
  }
  const missing = playerIds.filter((playerId) => !coconutCardIds[playerId]);
  if (missing.length > 0) {
    throw new Error(`Coconut preset: every seat needs a Coconut, missing [${missing.join(", ")}]`);
  }
  return {
    loreToWin: COCONUT_LORE_TO_WIN,
    coconut: {
      cardIds: Object.fromEntries(
        playerIds.map((playerId) => [playerId, coconutCardIds[playerId]!]),
      ),
      ...(collectionCardIds ? { collectionCardIds } : {}),
    },
  };
}

/** One seat's deck for Format Coconut validation: its cards and its Coconut. */
export interface LorcanaCoconutDeckEntry {
  cards: DeckCard[];
  coconut: CoconutDeckInput;
}

/**
 * Validate each seat's deck for Format Coconut (`validateCoconutDeck`).
 * Returns `undefined` without a card lookup: the caller then validates the
 * decks itself, as with the pod.
 */
export function validateLorcanaCoconutDecks(
  decks: Readonly<Record<string, LorcanaCoconutDeckEntry>>,
  lookup: ((cardId: string) => CardFormatData | undefined) | undefined,
): Record<string, CoconutDeckFormatResult> | undefined {
  if (!lookup) {
    return undefined;
  }
  return Object.fromEntries(
    Object.entries(decks).map(([playerId, deck]) => [
      playerId,
      validateCoconutDeck(deck.cards, lookup, deck.coconut),
    ]),
  );
}
