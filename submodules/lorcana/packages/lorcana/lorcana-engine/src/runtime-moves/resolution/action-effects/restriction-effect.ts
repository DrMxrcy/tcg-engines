import type { PlayerId } from "#core";
import type { RestrictionEffect } from "@tcg/lorcana-types";
import { normalizeLorcanaTarget } from "@tcg/lorcana-types/targeting";
import type { CardPlayedPayload } from "../../../types";
import { createLorcanaLogProjection } from "../../../types";
import type { LorcanaCardMeta, LorcanaG } from "../../../types";
import {
  addTemporaryPlayerRestriction,
  addTemporaryRestriction,
  resolveTemporaryEffectWindow,
} from "../../effects/temporary-effects";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { isPlayerTargetDescriptor, resolveEffectTargets } from "../../../targeting/runtime";
import { resolveTargetPlayerIds } from "./player-target-resolver";
import { getEffectTargetSelectionInput } from "./selection-state";
import { invalidateStaticEffects } from "../../rules/static-effects-invalidation";

export function isRestrictionEffect(effect: unknown): effect is RestrictionEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "restriction"
  );
}

export function resolveRestrictionEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: RestrictionEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const restriction =
    typeof effect.restriction === "string" && effect.restriction.trim().length > 0
      ? effect.restriction.trim()
      : undefined;
  if (!restriction) {
    return;
  }

  if (effect.target && isPlayerTargetDescriptor(normalizeLorcanaTarget(effect.target))) {
    const currentTurn = ctx.framework.state.status.turn ?? 1;
    const currentPlayerId = ctx.framework.state.currentPlayer;
    const turnPlayerId = resolveTurnOwnerId(ctx.framework.state, ctx.G);
    const targetPlayerIds = resolveTargetPlayerIds(
      ctx,
      cardPlayed,
      effect.target,
      getEffectTargetSelectionInput(effect.target, resolutionInput),
    );
    if (targetPlayerIds.length === 0) {
      return;
    }

    let nextState: LorcanaG["temporaryPlayerRestrictions"] = ctx.G.temporaryPlayerRestrictions;
    for (const playerId of targetPlayerIds) {
      const { startsAtTurn, expiresAtTurn } = resolveTemporaryEffectWindow(
        currentTurn,
        effect.duration,
        {
          currentPlayerId,
          targetOwnerId: playerId,
          controllerId: cardPlayed.playerId,
          turnPlayerId,
          // Inside for-each-opponent the seats are narrowed; windows count real seats.
          playerIds:
            resolutionInput.eventSnapshot?.opponentIterationPlayerIds ??
            ctx.framework.state.playerIds,
        },
      );
      nextState = addTemporaryPlayerRestriction(
        nextState,
        playerId,
        restriction,
        expiresAtTurn,
        startsAtTurn,
        {
          type: "restriction",
          sourceId: cardPlayed.cardId,
          duration: String(effect.duration ?? ""),
          ...(effect.linkedToSource === true ? { activeWhileSourceInPlay: true } : {}),
        },
      );
    }
    ctx.G.temporaryPlayerRestrictions = nextState as typeof ctx.G.temporaryPlayerRestrictions;
    // Static abilities and `hasStaticPlayerRestriction` checks key off the registry,
    // which is cached by `staticEffectsVersion`. Bump it so the new player restrictions
    // become visible immediately within the same move.
    invalidateStaticEffects(ctx);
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
  // Inside a for-each-opponent iteration the seats are narrowed to [controller,
  // opponent]; turn windows count the real seats (all players).
  const seatPlayerIds =
    resolutionInput.eventSnapshot?.opponentIterationPlayerIds ?? ctx.framework.state.playerIds;

  const restrictionKeys =
    restriction === "cant-challenge" && effect.defenderPlayers
      ? resolveTargetPlayerIds(
          ctx,
          cardPlayed,
          effect.defenderPlayers,
          getEffectTargetSelectionInput(effect.defenderPlayers, resolutionInput),
        ).map((playerId) => `cant-challenge-player:${playerId}`)
      : [restriction];

  for (const targetId of resolvedTargets) {
    const targetOwnerId = ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined;
    const { startsAtTurn, expiresAtTurn } = resolveTemporaryEffectWindow(
      currentTurn,
      effect.duration,
      {
        currentPlayerId,
        targetOwnerId,
        playerIds: seatPlayerIds,
        controllerId: cardPlayed.playerId,
        turnPlayerId,
      },
    );
    const currentMeta = (ctx.cards.require(targetId).meta ?? {}) as LorcanaCardMeta;
    let nextMeta = currentMeta;
    for (const restrictionKey of restrictionKeys) {
      nextMeta = addTemporaryRestriction(nextMeta, restrictionKey, expiresAtTurn, startsAtTurn, {
        type: "restriction",
        sourceId: cardPlayed.cardId,
        activeWhileSourceInPlay: effect.linkedToSource === true,
        duration: String(effect.duration ?? ""),
        condition: effect.condition as { type: string; [key: string]: unknown } | undefined,
      });
    }
    ctx.cards.patchMeta(targetId, nextMeta);
    if (
      restriction === "cant-ready-at-start-of-turn" &&
      effect.duration === "their-next-turn" &&
      !effect.condition &&
      !effect.linkedToSource
    ) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.nextStartReadyBlocked",
          { sourceId: cardPlayed.cardId, targetId },
          { mode: "PUBLIC" },
          "action",
        ),
      );
    }
    if (
      restriction === "cant-sing" &&
      effect.duration === "until-start-of-next-turn" &&
      !effect.condition &&
      !effect.linkedToSource
    ) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.singingBlockedUntilNextStart",
          { sourceId: cardPlayed.cardId, targetId, playerId: cardPlayed.playerId },
          { mode: "PUBLIC" },
          "action",
        ),
      );
    }
  }
}
