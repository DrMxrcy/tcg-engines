import type { CardInstanceId, MoveExecutionContext, PlayerId } from "#core";
import { queueTriggeredEvent, snapshotTriggeredCandidatesForCard } from "./triggered-abilities";

/** Discard cards from the player's hand to pay a cost, one discard event per card. */
export function discardCardsAsCost(
  ctx: MoveExecutionContext,
  playerId: PlayerId,
  cardIds: readonly CardInstanceId[],
): void {
  const triggerBatchKey = cardIds.join("|");
  for (const cardId of cardIds) {
    const triggerCandidates = snapshotTriggeredCandidatesForCard(ctx, cardId);
    ctx.framework.zones.moveCard(cardId, { zone: "discard", playerId });
    queueTriggeredEvent(ctx, {
      event: "discard",
      playerId,
      subjectCardId: cardId,
      triggerSourceCardId: cardId,
      eventSnapshot: { triggerAmount: cardIds.length, triggerBatchKey },
      triggerCandidates,
    });
  }
}
