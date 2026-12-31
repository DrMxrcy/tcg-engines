import type { CardInstanceId, PlayerId } from "#core";
import { createLorcanaLogProjection, type CardPlayedPayload } from "../../../types";
import type { DealDamageEffect } from "@tcg/lorcana-types";
import type { DynamicAmountEventSnapshot } from "../../../types/domain-events";
import { projectLorcanaCardDerived } from "../../../projection/card-derived";
import { createProjectionState } from "../../../rules/derived-state";
import { moveCardOutOfPlayWithStack, getCharacterIdsAtLocation } from "../../state/shift-stack";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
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
  queueTriggeredEvent,
  snapshotTriggeredCandidatesForCard,
  snapshotBoardTriggerCandidates,
} from "../../effects/triggered-abilities";
import { applyReplacementEffects, applySelfReplacement } from "../../effects/replacement-effects";
import type { TriggeredEventCandidate } from "../../../types/runtime-state";

type ResolvedDealDamageEffectInput = {
  eventSnapshot?: DynamicAmountEventSnapshot;
  targets: CardInstanceId[];
  amountByTarget?: Record<CardInstanceId, number>;
  /** The input the effect resolves with, for its own "instead" clause. */
  resolutionInput?: ActionResolutionInput;
};

/** What one card gets from one effect. */
type DamageHit = {
  /** The effect deals damage to this card, even if modifiers lower it to 0 (CR 1.9.5). */
  isDealt: boolean;
  dealtAmount: number;
  /** Damage counters put on this card; not dealt, so Resist does not apply (CR 8.8.3). */
  putAmount: number;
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
  outcomeDamageType: "effect" | "put";
  boardCandidatesSnapshot?: TriggeredEventCandidate[];
};

/** Place the damage counters. Returns whether any card took damage. */
function applyDamage(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  hits: ReadonlyMap<CardInstanceId, DamageHit>,
  options: ApplyDamageOptions,
): boolean {
  let changed = false;

  for (const [targetId, { isDealt, dealtAmount, putAmount }] of hits) {
    // A card that left play since is a new card, not the character this names (CR 7.1.6).
    if (!isCardInPlayZone(ctx, targetId)) continue;

    const appliedDamage = dealtAmount + putAmount;
    const dealDamageEvent = {
      event: "deal-damage" as const,
      subjectCardId: targetId,
      triggerSourceCardId: cardPlayed.cardId,
      sourceCardType: cardPlayed.cardType,
      playerId: ctx.framework.zones.getCardOwner(targetId) as PlayerId | undefined,
      eventSnapshot: { triggerAmount: dealtAmount, damageDealt: dealtAmount },
    };
    if (appliedDamage <= 0) {
      // The card takes no damage, but the source still dealt it (CR 1.9.5).
      if (isDealt) queueTriggeredEvent(ctx, dealDamageEvent);
      continue;
    }

    const meta = ctx.cards.require(targetId).meta ?? {};
    const currentDamage = Number(meta.damage ?? 0);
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
          damageDealt: isDealt ? dealtAmount : undefined,
        },
      },
    ];

    if (isDealt) triggeredEvents.push(dealDamageEvent);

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

/**
 * Work out what each target gets, before any counter is placed (CR 6.7.2.2): the base damage,
 * then the modifiers (CR 1.9.4), then other replacement effects. Damage lowered to 0 leaves
 * nothing to replace, so it does not use up a shield.
 */
function calculateDealtDamage(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: DealDamageEffect,
  resolvedInput: ResolvedDealDamageEffectInput,
): Map<CardInstanceId, DamageHit> {
  const registry = getOrBuildMoveRegistry(ctx);
  const hits = new Map<CardInstanceId, DamageHit>();
  const hitFor = (targetId: CardInstanceId): DamageHit => {
    let hit = hits.get(targetId);
    if (!hit) {
      hit = { isDealt: false, dealtAmount: 0, putAmount: 0 };
      hits.set(targetId, hit);
    }
    return hit;
  };

  for (const targetId of resolvedInput.targets) {
    // A card that left play since is a new card, not the character this names (CR 7.1.6).
    if (!isCardInPlayZone(ctx, targetId)) continue;

    const event = {
      kind: "deal-damage" as const,
      eventId: `deal-damage:${cardPlayed.cardId}:${targetId}`,
      sourceId: cardPlayed.cardId,
      controllerId: cardPlayed.playerId,
      targetId,
      amount: resolvedInput.amountByTarget?.[targetId] ?? 0,
    };
    const base = applySelfReplacement(ctx, event, {
      selfReplacement: effect.selfReplacement,
      cardPlayed,
      resolutionInput: resolvedInput.resolutionInput,
    }).amount;
    if (!Number.isFinite(base) || base <= 0) {
      effectLogger.warn(`Target ${targetId} has no damage to deal`);
      continue;
    }
    // Nothing would be dealt, so there is no event to replace (CR 6.5.3).
    if (isDealtDamagePrevented(ctx, targetId, registry)) continue;

    const amount =
      effect.ignoreResist === true
        ? base
        : Math.max(0, base - getResistValue(ctx, targetId, registry));
    if (amount === 0) {
      hitFor(targetId).isDealt = true;
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.damagePrevented",
          { playerId: cardPlayed.playerId, targetId, amount: base },
          { mode: "PUBLIC" },
          "rules",
        ),
      );
      effectLogger.debug(`Target ${targetId} took no damage after reduction`);
      continue;
    }

    const replaced = applyReplacementEffects(ctx, { ...event, amount });
    if (replaced.targetId !== targetId) {
      // Beast - Selfless Protector: "put that many damage counters on this character instead".
      hitFor(replaced.targetId).putAmount += replaced.amount;
    } else if (replaced.amount > 0) {
      const hit = hitFor(targetId);
      hit.isDealt = true;
      hit.dealtAmount += replaced.amount;
    }
  }

  return hits;
}

export function resolveDealDamageEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: DealDamageEffect,
  resolvedInput: ResolvedDealDamageEffectInput,
): void {
  // Snapshot board trigger candidates before dealing damage so observer triggers
  // (e.g. "whenever one of your other characters is banished") are captured
  // while the observers are still in play.
  const boardCandidatesSnapshot =
    resolvedInput.targets.length > 1 ? snapshotBoardTriggerCandidates(ctx) : undefined;
  const hits = calculateDealtDamage(ctx, cardPlayed, effect, resolvedInput);
  const tookDamage = applyDamage(ctx, cardPlayed, hits, {
    outcomeDamageType: "effect",
    boardCandidatesSnapshot,
  });
  // "Deal damage to do B" and "If you do": damage lowered to 0 was dealt (CR 1.9.5); damage
  // that was prevented or replaced with nothing was not (CR 6.5.4). Damage put on Beast -
  // Selfless Protector instead counts: his official card note has Teeth and Ambitions go on.
  markLastEffectPerformed(
    resolvedInput.eventSnapshot,
    [...hits.values()].some((hit) => hit.isDealt || hit.putAmount > 0),
  );

  // Dealing lethal damage may banish a static buff source (e.g. +Willpower
  // aura), causing other characters to become lethal. Sweep to catch cascades.
  if (tookDamage) {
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
  const hits = new Map<CardInstanceId, DamageHit>();
  for (const targetId of resolvedInput.targets) {
    const amount = resolvedInput.amountByTarget?.[targetId] ?? 0;
    if (Number.isFinite(amount) && amount > 0) {
      hits.set(targetId, { isDealt: false, dealtAmount: 0, putAmount: amount });
    } else {
      effectLogger.warn(`Target ${targetId} has no damage to deal`);
    }
  }
  applyDamage(ctx, cardPlayed, hits, { outcomeDamageType: "put", boardCandidatesSnapshot });
}
