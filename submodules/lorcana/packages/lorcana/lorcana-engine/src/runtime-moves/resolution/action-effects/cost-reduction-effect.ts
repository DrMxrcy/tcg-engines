import type { CostReductionEffect, LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { CardInstanceId, PlayerId } from "#core";
import { cardHasName, getCardNameVariants } from "../../../card-utils";
import type { CardPlayedPayload } from "../../../types";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import { resolveTemporaryEffectExpiryTurn } from "../../effects/temporary-effects";
import { resolveTargetPlayerIds } from "./player-target-resolver";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";

type ResolvedCostReductionEffectInput = {
  reductionAmount?: number;
};

export function isCostReductionEffect(effect: unknown): effect is CostReductionEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "cost-reduction"
  );
}

function resolveCostReductionAmount(
  effect: CostReductionEffect,
  resolvedAmount: number | undefined,
): number {
  if (typeof resolvedAmount === "number" && Number.isFinite(resolvedAmount)) {
    return Math.max(0, resolvedAmount);
  }

  if (typeof effect.amount === "number" && Number.isFinite(effect.amount)) {
    return Math.max(0, effect.amount);
  }

  const reduction = effect.reduction;
  if (
    reduction &&
    typeof reduction === "object" &&
    typeof reduction.ink === "number" &&
    Number.isFinite(reduction.ink)
  ) {
    return Math.max(0, reduction.ink);
  }

  return 0;
}

type NormalizedCardType = "character" | "item" | "location" | "action" | "song";

function normalizeCardType(
  cardType: CostReductionEffect["cardType"],
): NormalizedCardType | NormalizedCardType[] | undefined {
  if (Array.isArray(cardType)) {
    const normalized = cardType.filter(
      (value): value is NormalizedCardType =>
        value === "character" ||
        value === "item" ||
        value === "location" ||
        value === "action" ||
        value === "song",
    );
    return normalized.length > 0 ? normalized : undefined;
  }

  switch (cardType) {
    case "character":
    case "item":
    case "location":
    case "action":
    case "song":
      return cardType;
    default:
      return undefined;
  }
}

/**
 * The names "that name" stands for: every name the chosen card shares with the other revealed
 * cards. Two "Flotsam & Jetsam" share both names (CR 5.2.6.1); one revealed with a "Flotsam"
 * shares only that one.
 */
function getChosenCardNames(
  ctx: PlayCardExecutionContext,
  resolutionInput: ActionResolutionInput,
): string[] {
  const { chosenCardId, revealedCardIds = [] } = resolutionInput.eventSnapshot ?? {};
  const getDefinition = (cardId: CardInstanceId) =>
    ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined;
  const chosen = chosenCardId ? getDefinition(chosenCardId) : undefined;
  if (!chosen) {
    return [];
  }

  const others = revealedCardIds
    .filter((cardId) => cardId !== chosenCardId)
    .map(getDefinition)
    .filter((definition) => definition !== undefined);
  return getCardNameVariants(chosen).filter((name) =>
    others.every((definition) => cardHasName(definition, name)),
  );
}

export function resolveCostReductionEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: CostReductionEffect,
  resolutionInput: ActionResolutionInput,
  resolvedInput: ResolvedCostReductionEffectInput = {},
): void {
  const amount = resolveCostReductionAmount(effect, resolvedInput.reductionAmount);
  if (amount <= 0) {
    return;
  }

  const currentTurn = ctx.framework.state.status.turn ?? 1;
  const turnPlayerId = resolveTurnOwnerId(ctx.framework.state, ctx.G);
  // Inside for-each-opponent the seats are narrowed; windows count real seats.
  const seatPlayerIds =
    resolutionInput.eventSnapshot?.opponentIterationPlayerIds ?? ctx.framework.state.playerIds;
  const consumeOnUse = effect.duration === "next-play-this-turn";
  const normalizedCardType = normalizeCardType(effect.cardType);
  const normalizedClassification = effect.classification;

  const chosenCardNames =
    effect.cardName === undefined && effect.cardNameFrom === "chosen-card"
      ? getChosenCardNames(ctx, resolutionInput)
      : [];
  // "That name" of no card: a discount without a name would fit every card.
  if (effect.cardNameFrom === "chosen-card" && !effect.cardName && chosenCardNames.length === 0) {
    return;
  }

  const targetPlayerIds = resolveTargetPlayerIds(
    ctx,
    cardPlayed,
    effect.target,
    resolutionInput.targets,
  );
  const recipients = targetPlayerIds.length > 0 ? targetPlayerIds : [cardPlayed.playerId];
  const reductionsByPlayer =
    ctx.G.turnMetadata.pendingCostReductionsByPlayer ??
    (ctx.G.turnMetadata.pendingCostReductionsByPlayer = {});

  for (const recipientId of recipients) {
    const playerId = recipientId as PlayerId;
    const playerReductions = reductionsByPlayer[playerId] ?? [];
    const expiresAtTurn = resolveTemporaryEffectExpiryTurn(currentTurn, effect.duration, {
      currentPlayerId: ctx.framework.state.currentPlayer,
      targetOwnerId: playerId,
      controllerId: cardPlayed.playerId,
      turnPlayerId,
      playerIds: seatPlayerIds,
    });
    playerReductions.push({
      amount,
      sourceId: cardPlayed.cardId,
      cardType: normalizedCardType,
      classification: normalizedClassification,
      cardName: effect.cardName ?? chosenCardNames[0],
      ...(chosenCardNames.length > 1 ? { cardNames: chosenCardNames } : {}),
      playMethod: effect.playMethod,
      consumeOnUse,
      expiresAtTurn,
    });
    reductionsByPlayer[playerId] = playerReductions;
  }
}
