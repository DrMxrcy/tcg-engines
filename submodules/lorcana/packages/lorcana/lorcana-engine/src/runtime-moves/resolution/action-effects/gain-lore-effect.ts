import type { CardInstanceId } from "#core";
import type { GainLoreEffect } from "@tcg/lorcana-types";
import type { PlayerId } from "#core";
import type { CardPlayedPayload } from "../../../types/index";
import type { PlayCardExecutionContext } from "./types";
import { resolveCurrentTurnPlayerId, resolvePlayersActiveFirst } from "../../../targeting/runtime";
import { emitTriggeredLorcanaEvent } from "../../effects/triggered-abilities";
import { hasOpponentStaticPlayRestriction } from "../../rules/static-ability-utils";
import { hasTemporaryPlayerRestriction } from "../../effects/temporary-effects";
import { getOrBuildMoveRegistry } from "../../rules/move-registry-cache";

type ResolvedGainLoreEffectInput = {
  gainAmount?: number;
  /** Per-player amount, after replacement effects for that player (each player gaining is its own event). */
  gainAmountForPlayer?: (playerId: PlayerId) => number;
  selectedPlayerIds?: PlayerId[];
  selectedTargets?: CardInstanceId[];
};

export function isGainLoreEffect(effect: unknown): effect is GainLoreEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "gain-lore"
  );
}

function resolveGainLoreTargetPlayerIds(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  target: GainLoreEffect["target"],
  selectedPlayerIds?: PlayerId[],
  selectedTargets?: CardInstanceId[],
): PlayerId[] {
  const normalizedTarget = target ?? "CONTROLLER";
  const opponents = ctx.framework.state.playerIds.filter(
    (playerId) => playerId !== cardPlayed.playerId,
  );

  switch (normalizedTarget) {
    case "SELF":
    case "CONTROLLER":
      return [cardPlayed.playerId];
    case "EACH_PLAYER":
    case "ALL_PLAYERS":
      // CR 6.7.5: the active player acts first, then the others in turn order.
      return resolvePlayersActiveFirst(ctx);
    case "OPPONENT":
      return opponents.length > 0 ? [opponents[0]!] : [];
    case "OPPONENTS":
    case "EACH_OPPONENT":
      return resolvePlayersActiveFirst(ctx).filter((playerId) => playerId !== cardPlayed.playerId);
    case "CURRENT_TURN": {
      const currentTurnPlayerId = resolveCurrentTurnPlayerId(ctx);
      return currentTurnPlayerId ? [currentTurnPlayerId] : [];
    }
    case "CARD_OWNER":
      return [
        ...new Set(
          (selectedTargets ?? [])
            .map((cardId) => ctx.framework.zones.getCardOwner(cardId))
            .filter((playerId): playerId is PlayerId => typeof playerId === "string"),
        ),
      ];
    case "CHOSEN_PLAYER":
      return selectedPlayerIds ?? [];
    default:
      return [];
  }
}

function isPlayerBlockedFromGainingLore(
  ctx: PlayCardExecutionContext,
  playerId: PlayerId,
): boolean {
  const currentTurn = ctx.framework.state.status.turn ?? 1;
  if (
    hasTemporaryPlayerRestriction(
      ctx.G.temporaryPlayerRestrictions,
      playerId,
      currentTurn,
      "cant-gain-lore",
    )
  ) {
    return true;
  }

  const registry = getOrBuildMoveRegistry(ctx);

  return hasOpponentStaticPlayRestriction({
    state: ctx.framework.state,
    playerId,
    restriction: "cant-gain-lore",
    registry,
  });
}

export function resolveGainLoreEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: GainLoreEffect,
  resolvedInput: ResolvedGainLoreEffectInput,
): boolean {
  // The base amount may be 0 or less: a replacement effect can still raise it, so the
  // zero check runs per player, after that player's replacement.
  const gainAmount =
    typeof resolvedInput.gainAmount === "number" && Number.isFinite(resolvedInput.gainAmount)
      ? resolvedInput.gainAmount
      : 0;

  const targetPlayerIds = resolveGainLoreTargetPlayerIds(
    ctx,
    cardPlayed,
    effect.target,
    resolvedInput.selectedPlayerIds,
    resolvedInput.selectedTargets,
  );
  let gained = false;
  for (const playerId of targetPlayerIds) {
    // A blocked player gains nothing, so their replacement effects must not be consumed.
    if (isPlayerBlockedFromGainingLore(ctx, playerId)) {
      continue;
    }
    const playerGainAmount = resolvedInput.gainAmountForPlayer?.(playerId) ?? gainAmount;
    if (!Number.isFinite(playerGainAmount) || playerGainAmount <= 0) {
      continue;
    }
    gained = true;
    const currentLore = Number(ctx.G.lore[playerId] ?? 0);
    ctx.G.lore[playerId] = currentLore + playerGainAmount;
    emitTriggeredLorcanaEvent(
      ctx,
      "loreChanged",
      {
        playerId,
        operation: "add",
        previousLore: currentLore,
        source: "effect",
        amount: playerGainAmount,
        newLore: currentLore + playerGainAmount,
      },
      {
        event: "gain-lore",
        playerId,
        triggerSourceCardId: cardPlayed.cardId,
        eventSnapshot: {
          triggerAmount: playerGainAmount,
        },
      },
    );
  }
  return gained;
}
