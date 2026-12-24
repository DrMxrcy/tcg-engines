import type { CardInstanceId, PlayerId } from "#core";
import { emitTriggeredLorcanaEvent } from "../../triggered-abilities";
import { recordDiscardExitThisTurn } from "./turn-metrics";

/**
 * Counts a card that has just left its owner's discard and fires "whenever a card leaves
 * your discard" abilities (Kristoff - Icy Explorer). Call it once per card, after the move.
 */
export function recordCardLeftDiscard(
  ctx: Parameters<typeof emitTriggeredLorcanaEvent>[0],
  args: { cardId: CardInstanceId; ownerId: PlayerId; toZone: string },
): void {
  recordDiscardExitThisTurn(ctx);
  emitTriggeredLorcanaEvent(ctx, "cardLeftDiscard", args, {
    event: "leave-discard",
    playerId: args.ownerId,
    subjectCardId: args.cardId,
    fromZone: "discard",
    toZone: args.toZone,
  });
}
