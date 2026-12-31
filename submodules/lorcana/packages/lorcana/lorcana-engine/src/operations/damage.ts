import type { CardInstanceId, PlayerId } from "#core";
import { recordDamagedCharacterThisTurn } from "../runtime-moves/state/turn-metrics";
import {
  emitTriggeredLorcanaEvent,
  queueTriggeredEvent,
  snapshotTriggeredCandidatesForCard,
} from "../runtime-moves/effects/triggered-abilities";

type DamageCtx = Parameters<typeof recordDamagedCharacterThisTurn>[0] &
  Parameters<typeof emitTriggeredLorcanaEvent>[0] &
  Parameters<typeof snapshotTriggeredCandidatesForCard>[0] & {
    cards: {
      require: (id: CardInstanceId) => { meta?: Record<string, unknown> };
      patchMeta: (id: CardInstanceId, patch: Record<string, unknown>) => void;
    };
  };

/**
 * Applies challenge combat damage to one of the two combatants and emits the
 * standard triplet of events (`damageDealt`, `damage` on target, `deal-damage`
 * on source). Mirrors the original inline blocks in challenge.ts so that
 * attacker→defender and defender→attacker damage are produced identically.
 *
 * `isDealt` is false for counters put on a card that takes the damage for another. Damage
 * lowered to 0 is still dealt (CR 1.9.5), so it emits `deal-damage` alone.
 */
export function applyChallengeDamage(
  ctx: DamageCtx,
  params: {
    targetId: CardInstanceId;
    sourceId: CardInstanceId;
    amount: number;
    isDealt: boolean;
    attackerId: CardInstanceId;
    defenderId: CardInstanceId;
    targetOwnerId: PlayerId;
    sourceOwnerId: PlayerId;
  },
): { applied: boolean; nextDamage: number } {
  const {
    targetId,
    sourceId,
    amount,
    isDealt,
    attackerId,
    defenderId,
    targetOwnerId,
    sourceOwnerId,
  } = params;
  const currentDamage = Number(ctx.cards.require(targetId).meta?.damage ?? 0);
  const nextDamage = currentDamage + amount;

  const dealDamageEvent = {
    event: "deal-damage" as const,
    subjectCardId: sourceId,
    triggerSourceCardId: sourceId,
    playerId: sourceOwnerId,
    attackerId,
    defenderId,
    happenedInChallenge: true,
    eventSnapshot: { triggerAmount: amount, damageDealt: amount },
  };

  if (amount <= 0) {
    if (isDealt) {
      queueTriggeredEvent(ctx, {
        ...dealDamageEvent,
        triggerCandidates: snapshotTriggeredCandidatesForCard(ctx, sourceId),
      });
    }
    return { applied: false, nextDamage: currentDamage };
  }

  // Snapshot trigger candidates from the source and target BEFORE recording
  // the events. Challenge damage is followed by a lethal-banish step that may
  // remove either combatant from play; if events are processed after that
  // step, live-board lookup loses the banished card's triggers entirely.
  // Mirrors the existing `attackerBanishInChallengeCandidates` /
  // `defenderBanishInChallengeCandidates` snapshots in challenge.ts. Without
  // these, "deal-damage" / "damage" triggers on a card that dies in the same
  // challenge silently drop — see Mulan, Elite Archer's TRIPLE SHOT.
  const sourceTriggerCandidates = snapshotTriggeredCandidatesForCard(ctx, sourceId);
  const targetTriggerCandidates = snapshotTriggeredCandidatesForCard(ctx, targetId);

  ctx.cards.patchMeta(targetId, { damage: nextDamage });
  recordDamagedCharacterThisTurn(ctx, targetId);
  emitTriggeredLorcanaEvent(
    ctx,
    "damageDealt",
    {
      targetId,
      amount,
      newDamage: nextDamage,
      sourceId,
      // Counters put on another card instead are not combat damage (CR 1.9.1.2).
      damageType: isDealt ? "combat" : "put",
    },
    [
      {
        event: "damage",
        subjectCardId: targetId,
        triggerSourceCardId: sourceId,
        playerId: targetOwnerId,
        attackerId,
        defenderId,
        happenedInChallenge: true,
        triggerCandidates: targetTriggerCandidates,
        eventSnapshot: {
          triggerAmount: amount,
          damageDealt: isDealt ? amount : undefined,
        },
      },
      ...(isDealt ? [{ ...dealDamageEvent, triggerCandidates: sourceTriggerCandidates }] : []),
    ],
  );

  return { applied: true, nextDamage };
}
