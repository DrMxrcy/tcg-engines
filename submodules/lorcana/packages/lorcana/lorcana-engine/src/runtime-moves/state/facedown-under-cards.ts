/**
 * Facedown cards going from under a character or location to a discard
 *
 * Scrooge McDuck - Reformed Ebenezer Coconut: "If a player would put a facedown
 * card from under a character or location into their discard, they may put it
 * into their hand instead." It covers every player, and each owner decides for
 * their own cards.
 *
 * A banish runs in the middle of effects, challenges and costs that cannot stop
 * for a choice. So the cards first go to the discard, and as soon as the move
 * ends, or before the turn or the challenge it is part of goes on, each owner, in
 * turn order from the active player, picks which of them go to hand. A pending
 * choice blocks the bag, so nothing resolves in between. A card taken this way
 * counts as never having been in the discard: no "leaves your discard" event,
 * and the turn's discard counts are corrected. A card noted while the Coconut was
 * in the game stays on offer if the Coconut's player then leaves.
 */

import type { CardInstanceId, MoveExecutionContext, PlayerId } from "#core";
import { resolveTurnOwnerId } from "../../core/runtime/turn-owner";
import type {
  CardPlayedPayload,
  LorcanaCardMeta,
  LorcanaG,
  ResolutionSelectionContext,
} from "../../types";
import {
  createPendingActionEffect,
  enqueuePendingActionEffect,
} from "../resolution/action-effects/pending-action-effects";
import { getCurrentSelectionTargets } from "../resolution/action-effects/selection-state";
import type {
  ActionResolutionInput,
  PlayCardExecutionContext,
} from "../resolution/action-effects/types";
import { getCoconutSourceIds } from "./coconut-source";
import { isPlayerRemovedFromGame } from "./player-removal";
import { unrecordCardPutIntoDiscardThisTurn } from "./turn-metrics";

/** Engine-made effect of the pending choice; no card definition uses it. */
export type TakeFacedownUnderCardsEffect = {
  type: "take-facedown-under-cards";
  /** The cards on offer, all of one player. */
  cardIds: CardInstanceId[];
};

export function isTakeFacedownUnderCardsEffect(
  effect: unknown,
): effect is TakeFacedownUnderCardsEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    (effect as { type?: unknown }).type === "take-facedown-under-cards" &&
    Array.isArray((effect as { cardIds?: unknown }).cardIds)
  );
}

type StackContext = Pick<MoveExecutionContext, "cards" | "framework"> & {
  G: Pick<LorcanaG, "facedownUnderCardChoices">;
};

/** The first Coconut in the game with the replacement, whoever owns it. */
function findReplacementSource(ctx: StackContext): CardInstanceId | undefined {
  const cardIndex = ctx.framework.state._zonesPrivate?.cardIndex ?? {};
  return getCoconutSourceIds(
    cardIndex as Record<CardInstanceId, { zoneKey: string } | undefined>,
  ).find((sourceId) => {
    const definition = ctx.cards.getDefinition(sourceId) as
      | { abilities?: { type?: string; effect?: { type?: string } }[] }
      | undefined;
    return definition?.abilities?.some(
      (ability) =>
        ability.type === "static" && ability.effect?.type === "facedown-under-cards-to-hand",
    );
  });
}

/**
 * The facedown cards under a character or location. Read before its stack
 * moves: moving clears the cards' state.
 */
export function getFacedownCardsUnder(
  ctx: StackContext,
  topCardId: CardInstanceId,
): CardInstanceId[] {
  const topMeta = ctx.cards.getMeta(String(topCardId)) as LorcanaCardMeta | undefined;
  if (!topMeta?.cardsUnder?.length) {
    return [];
  }
  const cardType = (ctx.cards.getDefinition(topCardId) as { cardType?: string } | undefined)
    ?.cardType;
  if (cardType !== "character" && cardType !== "location") {
    return [];
  }
  return topMeta.cardsUnder.filter((cardId) => {
    const meta = ctx.cards.getMeta(String(cardId)) as LorcanaCardMeta | undefined;
    return meta?.underFacedown === true || meta?.publicFaceState === "faceDown";
  });
}

/** Note cards that just went to their owners' discards, if a Coconut lets the owners keep them. */
export function noteFacedownCardsDiscarded(
  ctx: StackContext,
  cardIds: readonly CardInstanceId[],
): void {
  if (cardIds.length === 0) {
    return;
  }
  const sourceId = findReplacementSource(ctx);
  if (!sourceId) {
    return;
  }
  const choices = ctx.G.facedownUnderCardChoices ?? (ctx.G.facedownUnderCardChoices = []);
  for (const cardId of cardIds) {
    const ownerId = ctx.framework.zones.getCardOwner(cardId) as PlayerId | undefined;
    if (ownerId) {
      choices.push({ cardId, ownerId, sourceId });
    }
  }
}

function isInDiscard(ctx: Pick<MoveExecutionContext, "framework">, cardId: CardInstanceId) {
  const zoneKey = ctx.framework.zones.getCardZone(cardId);
  return zoneKey === "discard" || (zoneKey?.startsWith("discard:") ?? false);
}

/**
 * Ask the next owner which of their noted cards go to hand. Runs after every
 * move, and before a turn transition or a challenge continues; does nothing while
 * another choice is waiting (that answer's move runs it again) or when nothing
 * was noted. Returns whether a choice now waits, so the caller must stop.
 */
export function offerFacedownUnderCards(
  baseCtx: Pick<MoveExecutionContext, "cards" | "framework"> & { G: object },
): boolean {
  const ctx = baseCtx as unknown as PlayCardExecutionContext;
  const G = ctx.G;
  if (!G.facedownUnderCardChoices?.length) {
    return false;
  }
  const { state } = ctx.framework;
  if (state.status.gameEnded) {
    G.facedownUnderCardChoices = undefined;
    return false;
  }
  if (state.priority.pendingChoice || (G.pendingEffects?.length ?? 0) > 0) {
    return false;
  }

  const waiting = G.facedownUnderCardChoices.filter(
    (choice) => !isPlayerRemovedFromGame(G, choice.ownerId) && isInDiscard(ctx, choice.cardId),
  );
  const seats = state.playerIds as readonly PlayerId[];
  const activeSeat = Math.max(0, seats.indexOf(resolveTurnOwnerId(state, G) as PlayerId));
  const ownerId = [...seats.slice(activeSeat), ...seats.slice(0, activeSeat)].find((playerId) =>
    waiting.some((choice) => choice.ownerId === playerId),
  );
  if (!ownerId) {
    G.facedownUnderCardChoices = undefined;
    return false;
  }

  const mine = waiting.filter((choice) => choice.ownerId === ownerId);
  const others = waiting.filter((choice) => choice.ownerId !== ownerId);
  G.facedownUnderCardChoices = others.length > 0 ? others : undefined;

  const sourceId = mine[0]!.sourceId;
  const cardIds = [...new Set(mine.map((choice) => choice.cardId))];
  const cardPlayed: CardPlayedPayload = {
    playerId: ownerId,
    cardId: sourceId,
    cardType: "character",
    costType: "free",
  };
  const effect: TakeFacedownUnderCardsEffect = { type: "take-facedown-under-cards", cardIds };
  const selectionContext: ResolutionSelectionContext = {
    origin: "pending-effect",
    requestId: "pending-facedown-under-cards",
    kind: "target-selection",
    sourceCardId: sourceId,
    chooserId: ownerId,
    currentSelection: {},
    submitField: "targets",
    targetDsl: [
      { selector: "chosen", count: { upTo: cardIds.length }, owner: "you", zones: ["discard"] },
    ],
    cardCandidateIds: cardIds,
    playerCandidateIds: [],
    allowedZones: ["discard"],
    minSelections: 0,
    maxSelections: cardIds.length,
    declaredMaxSelections: cardIds.length,
    ordered: false,
    autoRejected: false,
    promptLabel: "Choose any of these cards to put into your hand instead of your discard",
  };
  enqueuePendingActionEffect(
    ctx,
    createPendingActionEffect(ctx, {
      kind: "target-selection",
      sourceCardId: sourceId,
      controllerId: ownerId,
      chooserId: ownerId,
      cardPlayed,
      effect,
      resolutionInput: {},
      selectionContext,
    }),
  );
  return true;
}

/** Put the picked cards into their owner's hand; the others stay in the discard. */
export function resolveTakeFacedownUnderCards(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: TakeFacedownUnderCardsEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const picked = new Set<string>(getCurrentSelectionTargets(resolutionInput).map(String));
  for (const cardId of effect.cardIds) {
    if (!picked.has(cardId) || !isInDiscard(ctx, cardId)) {
      continue;
    }
    ctx.framework.zones.moveCard(cardId, { zone: "hand", playerId: cardPlayed.playerId });
    unrecordCardPutIntoDiscardThisTurn(ctx, cardPlayed.playerId);
  }
}
