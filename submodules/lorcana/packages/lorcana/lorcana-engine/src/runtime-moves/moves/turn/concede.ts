// .agents/skills/lorcana-rules/SKILL.md
// .agents/skills/lorcana-rules/indexes/by-topic/turn-actions.md

import type { PlayerId, RuntimeValidationResult } from "#core";
import { createLorcanaLogProjection, type LorcanaMoveDefinition } from "../../../types";
import { isPlayerRemovedFromGame } from "../../state/player-removal";
import { loseAndLeaveGame } from "./leave-game";

/**
 * Concede the game
 */
export const concede: LorcanaMoveDefinition<"concede"> = {
  ignorePriority: true,

  validate: (ctx): RuntimeValidationResult => {
    const { playerId } = ctx.args;

    const players = Object.keys(ctx.G.lore) as PlayerId[];
    if (
      !players.includes(playerId as PlayerId) ||
      isPlayerRemovedFromGame(ctx.G, playerId as PlayerId)
    ) {
      return { valid: false, error: "Invalid player", errorCode: "INVALID_PLAYER" };
    }

    // CR 2.3.3.4: a player who decides to concede loses. That decision is the
    // acting player's own; server-side losses (clock, drop) use forfeitGame.
    if (ctx.playerId !== playerId) {
      return {
        valid: false,
        error: "A player can only concede for themselves",
        errorCode: "NOT_OWN_CONCEDE",
      };
    }

    return { valid: true };
  },

  execute: (ctx) => {
    const { playerId } = ctx.args;
    ctx.framework.log(
      createLorcanaLogProjection(
        "lorcana.move.concede",
        {
          playerId: playerId as PlayerId,
        },
        { mode: "PUBLIC" },
        "action",
      ),
    );

    // CR 2.3.3.4: conceding loses. Two players: the other one wins. More:
    // the conceding player leaves and the game goes on (CR 9.2.3, 1.8.1.3).
    loseAndLeaveGame(ctx, playerId as PlayerId, `${playerId} conceded`);
  },

  available: (ctx) => !isPlayerRemovedFromGame(ctx.G, ctx.playerId),
};
