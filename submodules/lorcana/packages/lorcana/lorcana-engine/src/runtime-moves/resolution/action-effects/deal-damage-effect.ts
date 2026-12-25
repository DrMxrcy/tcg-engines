import type { CardInstanceId, PlayerId } from "#core";
import { createLorcanaLogProjection, type CardPlayedPayload } from "../../../types";
import type { DealDamageEffect } from "@tcg/lorcana-types";
import type { DynamicAmountEventSnapshot } from "../../../types/domain-events";
import { projectLorcanaCardDerived } from "../../../projection/card-derived";
import { createProjectionState } from "../../../rules/derived-state";
import { moveCardOutOfPlayWithStack, getCharacterIdsAtLocation } from "../../state/shift-stack";
import type { PlayCardExecutionContext } from "./types";
import { preventsDamageWhileChallenging } from "../../rules/challenge-damage-prevention";
import { effectLogger } from "./effect-logger";
import { markLastEffectPerformed } from "./event-snapshot-utils";
import {
  recordBanishedCharacterThisTurn,
  recordDamagedCharacterThisTurn,
} from "../../state/turn-metrics";
import { hasStaticCardRestriction } from "../../rules/static-ability-utils";
import { getOrBuildMoveRegistry } from "../../rules/move-registry-cache";
import { getKeywordsBeforeBanish } from "../../shared/banish-snapshot";
import { isCardInPlayZone } from "../../../operations/zones";
import { runGameStateCheck } from "../../state/game-state-check";
import {
  emitTriggeredLorcanaEvent,
  snapshotTriggeredCandidatesForCard,
  snapshotBoardTriggerCandidates,
} from "../../effects/triggered-abilities";
import type { TriggeredEventCandidate } from "../../../types/runtime-state";

type ResolvedDealDamageEffectInput = {
  eventSnapshot?: DynamicAmountEventSnapshot;
  targets: CardInstanceId[];
  amountByTarget?: Record<CardInstanceId, number>;
  /**
   * Damage a replacement effect moved to another card ("put that many damage counters
   * on this character instead"). The original target's Resist reduces it first; the
   * new target takes it as put counters, so its own Resist does not apply (CR 8.8.3).
   */
  redirectedDamage?: Array<{
    originalTargetId: CardInstanceId;
    targetId: CardInstanceId;
    amount: number;
  }>;
};

export function isDealDamageEffect(effect: unknown): effect is DealDamageEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "deal-damage"
  );
}

function getResistValue(
  ctx: PlayCardExecutionContext,
  targetId: CardInstanceId,
  registry?: import("../../../rules/static-effect-registry").StaticEffectRegistry,
): number {
  const runtimeCard = ctx.cards.require(targetId);
  const definition = runtimeCard.definition as { cardType?: string } | undefined;
  const cardType = definition?.cardType;
  if (cardType !== "character" && cardType !== "location") {
    return 0;
  }

  const derived = projectLorcanaCardDerived({
    definition: runtimeCard.definition,
    meta: runtimeCard.meta,
    state: createProjectionState(ctx.framework.state, ctx.G),
    cardInstanceId: targetId,
    ownerID: runtimeCard.ownerID as import("#core").PlayerId | undefined,
    controllerID: runtimeCard.controllerID as import("#core").PlayerId | undefined,
    zoneID: runtimeCard.zoneID,
    getDefinitionByInstanceId: (cardId) => ctx.cards.getDefinition(cardId),
    registry,
  });

  return Math.max(0, derived.keywordValues?.resist ?? 0);
}

/** "Can't be dealt damage" and "takes no damage while challenging" stop dealt damage only. */
function isDealtDamagePrevented(
  ctx: PlayCardExecutionContext,
  targetId: CardInstanceId,
  registry: import("../../../rules/static-effect-registry").StaticEffectRegistry,
): boolean {
  return (
    hasStaticCardRestriction({
      state: ctx.framework.state as Parameters<typeof hasStaticCardRestriction>[0]["state"],
      cardId: targetId,
      restriction: "cant-be-dealt-damage",
      registry,
    }) ||
    preventsDamageWhileChallenging(
      ctx.cards.require(targetId).meta ?? {},
      ctx.framework.state.status.turn ?? 1,
      ctx.G.challengeState?.attacker,
      targetId,
    )
  );
}

type ApplyDamageOptions = {
  applyResist: boolean;
  emitDealDamage: boolean;
  outcomeDamageType: "effect" | "put";
  checkDamageRestriction?: boolean;
  putAmountByTarget?: Record<CardInstanceId, number>;
  boardCandidatesSnapshot?: TriggeredEventCandidate[];
  registry?: import("../../../rules/static-effect-registry").StaticEffectRegistry;
};

function applyDamage(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  resolvedInput: ResolvedDealDamageEffectInput,
  options: ApplyDamageOptions,
): boolean {
  let changed = false;

  for (const targetId of resolvedInput.targets) {
    // A card that left play since is a new card, not the character this names (CR 7.1.6).
    if (!isCardInPlayZone(ctx, targetId)) continue;

    const resolvedAmount = resolvedInput.amountByTarget?.[targetId];
    let amount =
      typeof resolvedAmount === "number" && Number.isFinite(resolvedAmount)
        ? Math.max(0, resolvedAmount)
        : 0;
    const putAmount = Math.max(0, options.putAmountByTarget?.[targetId] ?? 0);

    if (amount <= 0 && putAmount <= 0) {
      effectLogger.warn(`Target ${targetId} has no damage to deal`);
      continue;
    }

    // "Can't be dealt damage" stops dealt damage only; counters a redirect puts here stay
    // (CR 1.9.1.2: put damage isn't dealt damage).
    if (options.checkDamageRestriction && amount > 0) {
      if (isDealtDamagePrevented(ctx, targetId, options.registry!)) {
        if (putAmount <= 0) continue;
        amount = 0;
      }
    }

    const meta = ctx.cards.require(targetId).meta ?? {};
    const currentDamage = Number(meta.damage ?? 0);
    const dealtDamage =
      options.applyResist && amount > 0
        ? Math.max(0, amount - getResistValue(ctx, targetId, options.registry))
        : amount;
    const appliedDamage = dealtDamage + putAmount;
    if (appliedDamage <= 0) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.damagePrevented",
          { playerId: cardPlayed.playerId, targetId, amount },
          { mode: "PUBLIC" },
          "rules",
        ),
      );
      effectLogger.debug(`Target ${targetId} took no damage after reduction`);
      continue;
    }

    const nextDamage = currentDamage + appliedDamage;

    ctx.cards.patchMeta(targetId, {
      ...meta,
      damage: nextDamage,
    });
    recordDamagedCharacterThisTurn(ctx, targetId);
    changed = true;

    const triggeredEvents: Parameters<typeof emitTriggeredLorcanaEvent>[3] = [
      {
        event: "damage",
        subjectCardId: targetId,
        triggerSourceCardId: cardPlayed.cardId,
        playerId: ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined,
        eventSnapshot: {
          triggerAmount: appliedDamage,
          damageDealt: options.emitDealDamage ? appliedDamage : undefined,
        },
      },
    ];

    if (options.emitDealDamage) {
      triggeredEvents.push({
        event: "deal-damage",
        subjectCardId: targetId,
        triggerSourceCardId: cardPlayed.cardId,
        sourceCardType: cardPlayed.cardType,
        playerId: ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined,
        eventSnapshot: {
          triggerAmount: appliedDamage,
          damageDealt: appliedDamage,
        },
      });
    }

    // Emit "damage" so "whenever this character takes damage" abilities fire.
    // Only dealt damage emits "deal-damage"; putting counters is a distinct rule action.
    emitTriggeredLorcanaEvent(
      ctx,
      "damageDealt",
      {
        targetId,
        amount: appliedDamage,
        newDamage: nextDamage,
        sourceId: cardPlayed.cardId,
        damageType: options.outcomeDamageType,
      },
      triggeredEvents,
    );

    // Use projected (effective) willpower from the runtime card, which accounts for
    // static +/−{W} aura modifiers (§1.8.1.4). Fall back to the definition value
    // in contexts (e.g. unit-test mocks) where the runtime card is not projected.
    const runtimeCard = ctx.cards.require(targetId) as { willpower?: number; cardType?: string };
    const def = ctx.cards.getDefinition(targetId) as
      | { willpower?: number; cardType?: string }
      | undefined;
    const willpower = runtimeCard.willpower ?? def?.willpower;
    const cardType = runtimeCard.cardType ?? def?.cardType;
    if (
      typeof willpower === "number" &&
      willpower > 0 &&
      nextDamage >= willpower &&
      (cardType === "character" || cardType === "location")
    ) {
      const subjectAtLocationId = meta.atLocationId as CardInstanceId | undefined;
      const ownerId = ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined;
      const keywordsBeforeBanish = getKeywordsBeforeBanish(ctx, targetId, cardPlayed.playerId);

      if (!ownerId) {
        effectLogger.fatal(`Target card ${targetId} not found in card index`);
        continue;
      }

      const cardTriggerCandidates = snapshotTriggeredCandidatesForCard(ctx, targetId);
      const triggerCandidates = options.boardCandidatesSnapshot
        ? [...cardTriggerCandidates, ...options.boardCandidatesSnapshot]
        : cardTriggerCandidates;
      const charsAtLocation =
        runtimeCard.cardType === "location" ? getCharacterIdsAtLocation(ctx, targetId) : undefined;
      const movedCardIds = moveCardOutOfPlayWithStack(ctx, targetId, {
        zone: "discard",
        playerId: ownerId,
      });
      emitTriggeredLorcanaEvent(
        ctx,
        "cardBanished",
        {
          cardId: targetId,
          sourceId: cardPlayed.cardId,
          snapshot: {
            damageDealt: appliedDamage,
            keywordsBeforeBanish,
            subjectAtLocationId,
          },
          reason: "lethal damage",
        },
        {
          event: "banish",
          playerId: ownerId,
          subjectCardId: targetId,
          triggerSourceCardId: targetId,
          triggerCandidates,
          eventSnapshot: {
            keywordsBeforeBanish,
            subjectAtLocationId,
            charactersAtSourceLocationBeforeBanish: charsAtLocation,
          },
        },
        movedCardIds,
      );
      recordBanishedCharacterThisTurn(ctx, targetId);
    }
  }

  return changed;
}

export function resolveDealDamageEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  _effect: DealDamageEffect,
  resolvedInput: ResolvedDealDamageEffectInput,
): void {
  // Snapshot board trigger candidates before dealing damage so observer triggers
  // (e.g. "whenever one of your other characters is banished") are captured
  // while the observers are still in play.
  const boardCandidatesSnapshot =
    resolvedInput.targets.length > 1 ? snapshotBoardTriggerCandidates(ctx) : undefined;
  const registry = getOrBuildMoveRegistry(ctx);
  const applyResist = _effect.ignoreResist !== true;
  let putAmountByTarget: Record<CardInstanceId, number> | undefined;
  for (const redirect of resolvedInput.redirectedDamage ?? []) {
    // The original target is the one that "would be dealt damage" (CR 6.5.3): if it can't be,
    // there is no event to redirect.
    if (isDealtDamagePrevented(ctx, redirect.originalTargetId, registry)) continue;
    const reduced = applyResist
      ? Math.max(0, redirect.amount - getResistValue(ctx, redirect.originalTargetId, registry))
      : Math.max(0, redirect.amount);
    putAmountByTarget ??= {};
    putAmountByTarget[redirect.targetId] = (putAmountByTarget[redirect.targetId] ?? 0) + reduced;
  }
  const dealtAnyDamage = applyDamage(ctx, cardPlayed, resolvedInput, {
    applyResist,
    putAmountByTarget,
    emitDealDamage: true,
    outcomeDamageType: "effect",
    checkDamageRestriction: true,
    boardCandidatesSnapshot,
    registry,
  });
  markLastEffectPerformed(resolvedInput.eventSnapshot, dealtAnyDamage);

  // Dealing lethal damage may banish a static buff source (e.g. +Willpower
  // aura), causing other characters to become lethal. Sweep to catch cascades.
  if (dealtAnyDamage) {
    runGameStateCheck(ctx, { reasonCardId: cardPlayed.cardId });
  }
}

export function resolvePutDamageLikeEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  resolvedInput: ResolvedDealDamageEffectInput,
): void {
  const boardCandidatesSnapshot =
    resolvedInput.targets.length > 1 ? snapshotBoardTriggerCandidates(ctx) : undefined;
  applyDamage(ctx, cardPlayed, resolvedInput, {
    applyResist: false,
    emitDealDamage: false,
    outcomeDamageType: "put",
    boardCandidatesSnapshot,
  });
}
