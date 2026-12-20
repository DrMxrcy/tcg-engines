import type { EnablePlayFromUnderEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import { resolveTemporaryEffectExpiryTurn } from "../../effects/temporary-effects";
import { addPlayFromUnderPermission } from "../../effects/play-from-under-permissions";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";

export function isEnablePlayFromUnderEffect(effect: unknown): effect is EnablePlayFromUnderEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "enable-play-from-under"
  );
}

export function resolveEnablePlayFromUnderEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: EnablePlayFromUnderEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const currentTurn = ctx.framework.state.status.turn ?? 1;
  const expiresAtTurn = resolveTemporaryEffectExpiryTurn(
    currentTurn,
    effect.duration ?? "this-turn",
    {
      currentPlayerId: ctx.framework.state.currentPlayer,
      targetOwnerId: cardPlayed.playerId,
      controllerId: cardPlayed.playerId,
      turnPlayerId: resolveTurnOwnerId(ctx.framework.state, ctx.G),
      // Inside for-each-opponent the seats are narrowed; windows count real seats.
      playerIds:
        resolutionInput.eventSnapshot?.opponentIterationPlayerIds ?? ctx.framework.state.playerIds,
    },
  );

  addPlayFromUnderPermission(ctx.G.playFromUnderPermissions, cardPlayed.playerId, {
    sourceItemId: cardPlayed.cardId,
    expiresAtTurn,
    cardType: effect.cardType,
    controllerId: cardPlayed.playerId,
  });
}
