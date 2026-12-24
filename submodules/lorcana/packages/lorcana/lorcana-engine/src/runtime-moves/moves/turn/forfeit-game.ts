import type { PlayerId, RuntimeValidationResult } from "#core";
import { createLorcanaLogProjection, type LorcanaMoveDefinition } from "../../../types";
import { isPlayerRemovedFromGame } from "../../state/player-removal";
import { loseAndLeaveGame } from "./leave-game";

/**
 * Server-only move that ends the game in favour of a specific player.
 *
 * Used by the server for timeout/disconnect forfeits. Cannot be called by
 * players (serverOnly: true). ignorePriority: true so it can fire at any
 * point in the turn, regardless of who holds priority.
 *
 * With `loserId` (e.g. that player ran out of time) only that player loses:
 * in a multiplayer game they leave and the game goes on (CR 9.2.3) until one
 * player remains (CR 1.8.1.3). Without it the game ends for `winnerId`.
 */
export const forfeitGame: LorcanaMoveDefinition<"forfeitGame"> = {
  serverOnly: true,
  ignorePriority: true,

  validate: (ctx): RuntimeValidationResult => {
    const { winnerId, loserId } = ctx.args;
    const players = Object.keys(ctx.G.lore) as PlayerId[];
    if (
      !players.includes(winnerId as PlayerId) ||
      isPlayerRemovedFromGame(ctx.G, winnerId as PlayerId)
    ) {
      return { valid: false, error: "Invalid winner", errorCode: "INVALID_PLAYER" };
    }
    if (
      loserId !== undefined &&
      (loserId === winnerId ||
        !players.includes(loserId) ||
        isPlayerRemovedFromGame(ctx.G, loserId))
    ) {
      return { valid: false, error: "Invalid loser", errorCode: "INVALID_PLAYER" };
    }
    return { valid: true };
  },

  execute: (ctx) => {
    const { winnerId, loserId, reason } = ctx.args;

    ctx.framework.log(
      createLorcanaLogProjection(
        "lorcana.move.forfeitGame",
        { winnerId: winnerId as PlayerId, reason },
        { mode: "PUBLIC" },
        "action",
      ),
    );

    if (loserId !== undefined) {
      loseAndLeaveGame(ctx, loserId, reason);
      return;
    }

    ctx.framework.events.endGame({
      winner: winnerId,
      reason,
    });
  },
};
