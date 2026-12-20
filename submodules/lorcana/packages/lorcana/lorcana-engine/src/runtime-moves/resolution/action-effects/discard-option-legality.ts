import type { CardInstanceId } from "#core";
import type { CardSelectionFilter, DiscardEffect } from "@tcg/lorcana-types";
import { isCardType, isClassification } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import { passesFilter } from "../../../targeting/runtime/target-resolver";

type DiscardLegalityContext = Parameters<typeof passesFilter>[0];

type CardDefinitionLike = {
  cardType?: string;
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
  const rawFilter = effect.filter;
  const filter =
    rawFilter &&
    !Array.isArray(rawFilter) &&
    !("type" in rawFilter && typeof rawFilter.type === "string")
      ? (rawFilter as CardSelectionFilter)
      : undefined;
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

      const definition = ctx.cards.getDefinition(cardId) as CardDefinitionLike | undefined;
      if (!definition) {
        return false;
      }

      if (
        Array.isArray(effect.filters) &&
        !effect.filters.every((entry) =>
          passesFilter(
            ctx,
            cardId,
            entry as unknown as Record<string, unknown>,
            cardPlayed.playerId,
          ),
        )
      ) {
        return false;
      }

      if (
        filter &&
        typeof filter.cardType === "string" &&
        isCardType(filter.cardType) &&
        definition.cardType !== filter.cardType
      ) {
        return false;
      }
      if (
        filter &&
        typeof filter.notCardType === "string" &&
        isCardType(filter.notCardType) &&
        definition.cardType === filter.notCardType
      ) {
        return false;
      }
      if (
        filter &&
        typeof filter.maxCost === "number" &&
        typeof definition.cost === "number" &&
        definition.cost > filter.maxCost
      ) {
        return false;
      }
      if (
        filter &&
        typeof filter.classification === "string" &&
        isClassification(filter.classification) &&
        !(definition.classifications ?? []).includes(filter.classification)
      ) {
        return false;
      }
      return true;
    });

    return candidates.length >= (legalityOptions.allowPartialDiscard ? 1 : requiredAmount);
  });
}
