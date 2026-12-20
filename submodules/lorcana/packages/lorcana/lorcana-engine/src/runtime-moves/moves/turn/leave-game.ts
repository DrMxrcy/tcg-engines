// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 2.3.3.4 (conceding loses), 9.2.3 (a player who loses leaves the game),
// 1.8.1.3 (the last player remaining wins).

import type { MoveExecutionContext, PlayerId } from "#core";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import { getNextBagResolver, hasPendingBagItems } from "../../effects/triggered-abilities";
import { getPlayersRemainingAfter, removePlayerFromGame } from "../../state/player-removal";
import { continuePendingTurnTransition } from "./pass-turn";

type LeaveGameContext = Pick<
  MoveExecutionContext,
  "G" | "playerId" | "query" | "framework" | "cards"
>;

/**
 * A player loses outside the turn structure (concede, forfeit, clock). With one
 * player left the game ends in that player's favour (CR 1.8.1.3), which is
 * always the case in a two-player game. Otherwise the player leaves (CR 9.2.3)
 * and the game goes on: if it was their turn, play passes to the next player
 * still in the game.
 */
export function loseAndLeaveGame(ctx: LeaveGameContext, playerId: PlayerId, reason: string): void {
  const remainingPlayers = getPlayersRemainingAfter(ctx.G, playerId);
  if (remainingPlayers.length <= 1) {
    ctx.framework.events.endGame({ winner: remainingPlayers[0], reason });
    return;
  }

  const turnOwner = resolveTurnOwnerId(ctx.framework.state, ctx.G);
  removePlayerFromGame(ctx, playerId);

  if (turnOwner === playerId) {
    ctx.G.pendingTurnTransition = { previousPlayer: playerId, stage: "advance-turn" };
  } else if (ctx.framework.state.priority.holder === playerId) {
    ctx.framework.priority.setHolder(getNextBagResolver(ctx) ?? turnOwner);
  }

  // A turn transition waiting only on the removed player's bag entries or
  // choices resumes now; one still waiting on other players resumes as usual.
  if (
    ctx.G.pendingTurnTransition &&
    !hasPendingBagItems(ctx) &&
    !ctx.framework.state.priority.pendingChoice &&
    ctx.G.pendingEffects.length === 0
  ) {
    continuePendingTurnTransition(ctx);
  }
}
