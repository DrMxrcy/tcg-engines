import type { CardInstanceId, PlayerId } from "#core";
import type { CardSelectionFilter, DiscardEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import { passesFilter } from "../../../targeting/runtime/target-resolver";

type DiscardLegalityContext = Parameters<typeof passesFilter>[0];

type CardDefinitionLike = {
  cardType?: string;
  actionSubtype?: string;
  classifications?: string[];
  cost?: number;
};

export type DiscardOptionLegalityOptions = {
  /**
   * A "choose one" option may be chosen when its discard can be done only in
   * part: the player discards as many as they can (CR 1.2.3; Lucifer - Cunning
   * Cat ruling). An "or" branch must still be performed in full.
   */
  allowPartialDiscard?: boolean;
};

/** Whether a card fits what a discard effect asks for. */
export function matchesDiscardFilter(
  ctx: DiscardLegalityContext,
  cardId: CardInstanceId,
  effect: DiscardEffect,
  controllerId: PlayerId,
): boolean {
  // The plural `filters` list (e.g. ROYAL SUMMONS' Princess-or-Queen `or`
  // filter) narrows the discardable cards on top of the singular `filter`.
  if (
    Array.isArray(effect.filters) &&
    !effect.filters.every((entry) =>
      passesFilter(ctx, cardId, entry as unknown as Record<string, unknown>, controllerId),
    )
  ) {
    return false;
  }

  const rawFilter = effect.filter;
  if (
    rawFilter &&
    typeof rawFilter === "object" &&
    !Array.isArray(rawFilter) &&
    "type" in rawFilter &&
    typeof rawFilter.type === "string"
  ) {
    return passesFilter(ctx, cardId, rawFilter as Record<string, unknown>, controllerId);
  }

  const filter =
    rawFilter &&
    !Array.isArray(rawFilter) &&
    !("type" in rawFilter && typeof rawFilter.type === "string")
      ? (rawFilter as CardSelectionFilter)
      : undefined;
  if (!filter) {
    return true;
  }

  const definition = ctx.cards.getDefinition(cardId) as CardDefinitionLike | undefined;
  if (!definition) {
    return false;
  }

  if (typeof filter.cardType === "string") {
    if (filter.cardType === "song") {
      if (definition.cardType !== "action" || definition.actionSubtype !== "song") {
        return false;
      }
    } else if (definition.cardType !== filter.cardType) {
      return false;
    }
  }

  if (typeof filter.notCardType === "string") {
    if (filter.notCardType === "song") {
      if (definition.actionSubtype === "song") {
        return false;
      }
    } else if (definition.cardType === filter.notCardType) {
      return false;
    }
  }

  if (typeof filter.maxCost === "number") {
    const cost = Number(definition.cost ?? 0);
    if (!Number.isFinite(cost) || cost > filter.maxCost) {
      return false;
    }
  }

  if (typeof filter.classification === "string") {
    const classifications = definition.classifications ?? [];
    if (!classifications.includes(filter.classification)) {
      return false;
    }
  }

  return true;
}

/**
 * Whether each target player has enough eligible cards for a discard option.
 * Shared by the resolver's option legality and the player-facing choice prompt
 * so both agree on which options can be chosen.
 */
export function hasDiscardOptionCandidates(
  ctx: DiscardLegalityContext,
  cardPlayed: CardPlayedPayload,
  effect: DiscardEffect,
  targetPlayerIds: readonly string[],
  legalityOptions: DiscardOptionLegalityOptions = {},
): boolean {
  if (targetPlayerIds.length === 0) {
    return false;
  }

  const sourceZone = effect.from ?? "hand";
  const rawAmount =
    typeof effect.amount === "number" && Number.isFinite(effect.amount)
      ? Math.max(0, Math.floor(effect.amount))
      : 1;
  const discardAll = effect.amount === "all";
  const requiredAmount = discardAll ? 0 : rawAmount;
  if (discardAll) {
    return true;
  }
  if (requiredAmount <= 0) {
    return false;
  }

  return targetPlayerIds.every((targetPlayerId) => {
    const candidates = (
      ctx.framework.zones.getCards({
        zone: sourceZone,
        playerId: targetPlayerId,
      }) as CardInstanceId[]
    ).filter((cardId) => {
      if (
        sourceZone === "hand" &&
        cardId === cardPlayed.cardId &&
        targetPlayerId === cardPlayed.playerId
      ) {
        return false;
      }

      return (
        ctx.cards.getDefinition(cardId) !== undefined &&
        matchesDiscardFilter(ctx, cardId, effect, cardPlayed.playerId as PlayerId)
      );
    });

    return candidates.length >= (legalityOptions.allowPartialDiscard ? 1 : requiredAmount);
  });
}
