import type { WinGameEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { markLastEffectPerformed } from "./event-snapshot-utils";

export function isWinGameEffect(effect: unknown): effect is WinGameEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "win-game"
  );
}

/**
 * "You win the game." Ends the game with the effect's controller as the
 * winner through the same `endGame` path concede and deck-out use, so the
 * flow reports it as an ordinary game over. A game that already ended keeps
 * its first result: `status` is the runtime's live match status (endGame
 * writes to it at once), while the snapshot's `gameEnded` flag is taken
 * when the move starts, so only `status` sees an earlier win in this move.
 */
export function resolveWinGameEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  _effect: WinGameEffect,
  resolutionInput: ActionResolutionInput,
): void {
  resolutionInput.eventSnapshot ??= {};
  if (ctx.framework.state.gameEnded || ctx.framework.state.status?.gameEnded) {
    markLastEffectPerformed(resolutionInput.eventSnapshot, false);
    return;
  }

  const source = ctx.cards.getDefinition(cardPlayed.cardId) as
    | { name?: string; version?: string }
    | undefined;
  const sourceName = source?.name
    ? source.version
      ? `${source.name} - ${source.version}`
      : source.name
    : undefined;

  ctx.framework.events.endGame({
    winner: cardPlayed.playerId,
    reason: sourceName ? `Won by card effect (${sourceName})` : "Won by card effect",
  });
  markLastEffectPerformed(resolutionInput.eventSnapshot, true);
}
