import type { PlayerId } from "#core";
import type { LoseKeywordEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import type { LorcanaCardMeta } from "../../../types";
import {
  addTemporaryLostKeyword,
  pruneExpiredTemporaryEffects,
  resolveTemporaryEffectWindow,
} from "../../effects/temporary-effects";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { resolveEffectTargets } from "../../../targeting/runtime";
import { getEffectTargetSelectionInput } from "./selection-state";

export function isLoseKeywordEffect(effect: unknown): effect is LoseKeywordEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "lose-keyword"
  );
}

export function resolveLoseKeywordEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: LoseKeywordEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const keyword =
    typeof effect.keyword === "string" && effect.keyword.trim().length > 0
      ? effect.keyword.trim()
      : undefined;
  if (!keyword) {
    return;
  }

  const resolvedTargets =
    resolveEffectTargets(
      ctx,
      cardPlayed,
      effect.target,
      getEffectTargetSelectionInput(effect.target, resolutionInput),
      resolutionInput.eventSnapshot,
    ) ?? [];
  if (resolvedTargets.length === 0) {
    return;
  }

  const currentTurn = ctx.framework.state.status.turn ?? 1;
  const currentPlayerId = ctx.framework.state.currentPlayer;
  const turnPlayerId = resolveTurnOwnerId(ctx.framework.state, ctx.G);

  for (const targetId of resolvedTargets) {
    const targetOwnerId = ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined;
    const { startsAtTurn, expiresAtTurn } = resolveTemporaryEffectWindow(
      currentTurn,
      effect.duration,
      {
        currentPlayerId,
        targetOwnerId,
        controllerId: cardPlayed.playerId,
        turnPlayerId,
        // Inside for-each-opponent the seats are narrowed; windows count real seats.
        playerIds:
          resolutionInput.eventSnapshot?.opponentIterationPlayerIds ??
          ctx.framework.state.playerIds,
      },
    );
    // Before v0.8.5 a lost keyword stayed stored after it had ended: in a game saved then, the
    // old one would hide the new one until the turn ends.
    const currentMeta =
      pruneExpiredTemporaryEffects(
        ctx.cards.require(targetId).meta as LorcanaCardMeta | undefined,
        currentTurn,
      ) ?? {};
    ctx.cards.patchMeta(
      targetId,
      addTemporaryLostKeyword(currentMeta, keyword, expiresAtTurn, startsAtTurn),
    );
  }
}
