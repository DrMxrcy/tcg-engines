import type { PlayerId } from "#core";
import type { GrantAbilityEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import type { LorcanaCardMeta } from "../../../types";
import { addTemporaryAbility, resolveTemporaryEffectWindow } from "../../effects/temporary-effects";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { resolveEffectTargets } from "../../../targeting/runtime";
import { getEffectTargetSelectionInput } from "./selection-state";

export function isGrantAbilityEffect(effect: unknown): effect is GrantAbilityEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "grant-ability"
  );
}

export function resolveGrantAbilityEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: GrantAbilityEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const structuredAbility =
    effect.ability && typeof effect.ability === "object" && !Array.isArray(effect.ability)
      ? effect.ability
      : undefined;
  const ability =
    typeof effect.ability === "string"
      ? effect.ability.trim()
      : structuredAbility
        ? "id" in structuredAbility &&
          typeof structuredAbility.id === "string" &&
          structuredAbility.id.trim().length > 0
          ? structuredAbility.id.trim()
          : typeof structuredAbility.type === "string"
            ? structuredAbility.type.trim()
            : undefined
        : undefined;
  if (!ability) {
    return;
  }

  const resolvedTargets =
    resolveEffectTargets(
      ctx,
      cardPlayed,
      effect.target,
      getEffectTargetSelectionInput(effect.target, resolutionInput),
    ) ?? [];
  if (resolvedTargets.length === 0) {
    return;
  }

  const currentTurn = ctx.framework.state.status.turn ?? 1;
  const currentPlayerId = ctx.framework.state.currentPlayer;
  const turnPlayerId = resolveTurnOwnerId(ctx.framework.state, ctx.G);

  // Only structured triggered abilities can be granted multiple times by
  // different source cards (e.g. two Medallion Weights granting
  // "draw-when-challenging" to the same character). For those we accumulate
  // the granting source IDs in the payload so the trigger scanner can produce
  // one candidate per source and avoid deduplication collapsing stacked grants.
  // Keyword-like abilities (non-triggered) are not stacked this way.
  const isStructuredTriggeredAbility =
    structuredAbility !== undefined &&
    typeof structuredAbility.type === "string" &&
    structuredAbility.type === "triggered";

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
    const currentMeta = (ctx.cards.require(targetId).meta ?? {}) as LorcanaCardMeta;

    ctx.cards.patchMeta(
      targetId,
      addTemporaryAbility(currentMeta, ability, expiresAtTurn, startsAtTurn, {
        ...(structuredAbility ?? { type: ability }),
        sourceId: cardPlayed.cardId,
        // addTemporaryAbility collects the ids of the grants that apply at the same time.
        ...(isStructuredTriggeredAbility ? { instanceSourceIds: [cardPlayed.cardId] } : {}),
        duration: effect.duration,
      }),
    );
  }
}
