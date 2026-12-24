/**
 * Public Log Privacy
 *
 * A public message may name a card only if every player could identify it before
 * the move or after it, or because the move showed it to all of them. Any other
 * card is counted in the public message and named only to the players who may
 * know it.
 */

import type {
  CardInstanceId,
  MatchState,
  PlayerId,
  PublishedGameEvent,
  ViewRoleContext,
} from "#core";
import { isInkwellZoneKey } from "../runtime-moves/state/locked-inkwell";
import type { LorcanaMatchState } from "../types";
import type { LorcanaLogMessage, LogTargetId } from "../types/log-messages";
import type { MoveLog } from "../types/move-log";
import {
  isCardVisibleToRole,
  isCardVisibleViaReveal,
  isPublicProjectionZone,
} from "./card-visibility";

export interface MoveVisibilityInput {
  /** The state the move was made in; without it only `state` and the events count. */
  previousState?: MatchState;
  /** The state after the move. */
  state: MatchState;
  /** What the move published: its reveals and card moves. */
  events: readonly PublishedGameEvent[];
}

interface MoveVisibility {
  /** A card instance that not every player can identify. */
  isHidden: (id: string) => boolean;
  /** Players who may know the card. */
  mayKnow: (playerId: PlayerId, id: string) => boolean;
  playerIds: readonly PlayerId[];
  ownerOf: (id: string) => PlayerId | undefined;
}

/** Split a message into what everyone may read and, for each player, what only they may. */
type SplitMessage = {
  public: LorcanaLogMessage[];
  /** The message naming these hidden cards. */
  detail: (cardIds: CardInstanceId[]) => LorcanaLogMessage;
  hidden: CardInstanceId[];
};

const PUBLIC_VIEWER: ViewRoleContext = { role: "spectator" };

/** Whether a card moved here faceup is shown to every player on the way. */
function isFaceupZone(zoneKey: string): boolean {
  return isPublicProjectionZone(zoneKey) || zoneKey === "limbo" || zoneKey.startsWith("limbo:");
}

export function createMoveVisibility(input: MoveVisibilityInput): MoveVisibility {
  const states = (input.previousState ? [input.previousState, input.state] : [input.state]).map(
    (state) => state as unknown as LorcanaMatchState,
  );
  const playerIds = input.state.ctx.playerIds as readonly PlayerId[];
  const shownToAll = new Set<string>();
  const shownToPlayer = new Map<string, Set<string>>();
  for (const { event } of input.events) {
    if (event.kind === "CARD_MOVED" && event.faceDown !== true && isFaceupZone(event.toZone)) {
      shownToAll.add(event.cardId);
    }
    if (event.kind !== "REVEAL_CREATED") continue;
    const { visibleTo } = event;
    const toEveryone =
      visibleTo === "all" || playerIds.every((playerId) => visibleTo.includes(playerId));
    for (const cardId of event.cardIds) {
      if (toEveryone) {
        shownToAll.add(cardId);
        continue;
      }
      for (const playerId of visibleTo) {
        const shown = shownToPlayer.get(playerId) ?? new Set<string>();
        shownToPlayer.set(playerId, shown.add(cardId));
      }
    }
  }

  const entryOf = (state: LorcanaMatchState, id: string) => {
    const { cardIndex } = state.ctx.zones.private;
    return Object.hasOwn(cardIndex, id) ? cardIndex[id] : undefined;
  };
  return {
    isHidden: (id) =>
      states.some((state) => entryOf(state, id)) &&
      !shownToAll.has(id) &&
      !states.some((state) => isCardVisibleToRole(state, id, PUBLIC_VIEWER)),
    mayKnow: (playerId, id) => {
      const viewer: ViewRoleContext = { role: "player", playerID: playerId };
      return (
        shownToPlayer.get(playerId)?.has(id) === true ||
        states.some((state) =>
          // CR 7.5.4: nobody can look at a card in an inkwell, not even its owner.
          isInkwellZoneKey(entryOf(state, id)?.zoneKey)
            ? isCardVisibleViaReveal(state, id, viewer)
            : isCardVisibleToRole(state, id, viewer),
        )
      );
    },
    playerIds,
    ownerOf: (id) =>
      states.map((state) => entryOf(state, id)?.ownerID).find(Boolean) as PlayerId | undefined,
  };
}

/** Name in public only the cards every player can identify; tell the others who may know. */
export function withholdHiddenCards(log: MoveLog, visibility: MoveVisibility): MoveLog {
  const publicMessages: LorcanaLogMessage[] = [];
  const privateByPlayerId = { ...log.privateByPlayerId };
  let changed = false;
  for (const message of log.public) {
    const split = splitMessage(message, visibility);
    if (!split) {
      publicMessages.push(message);
      continue;
    }
    changed = true;
    publicMessages.push(...split.public);
    for (const playerId of visibility.playerIds) {
      const known = split.hidden.filter((cardId) => visibility.mayKnow(playerId, cardId));
      if (known.length > 0) {
        privateByPlayerId[playerId] = [...(privateByPlayerId[playerId] ?? []), split.detail(known)];
      }
    }
  }
  if (!changed) return log;
  return {
    ...log,
    public: publicMessages,
    ...(Object.keys(privateByPlayerId).length > 0 ? { privateByPlayerId } : {}),
  };
}

/** Undefined when the message names no hidden card. */
function splitMessage(
  message: LorcanaLogMessage,
  visibility: MoveVisibility,
): SplitMessage | undefined {
  const { isHidden } = visibility;
  switch (message.key) {
    case "lorcana.bag.resolve.completed.targets":
    case "lorcana.bag.resolve.completed.targets.named":
    case "lorcana.bag.resolve.pending.named.targets":
    case "lorcana.effect.resolve.discardChoice":
    case "lorcana.effect.resolve.discardChoice.named":
    case "lorcana.effect.resolve.targetSelection":
    case "lorcana.effect.resolve.targetSelection.named":
    case "lorcana.effect.resolve.optionalSelection.accepted.targets":
    case "lorcana.effect.resolve.optionalSelection.accepted.targets.named":
    case "lorcana.effect.resolve.optionalSelection.freePlay.named":
      return splitTargets(message, message.values.targets, isHidden);

    case "lorcana.effect.resolve.choiceSelection.withReveal": {
      const { revealedCardId, ...values } = message.values;
      if (!isHidden(revealedCardId)) return undefined;
      return {
        public: [{ key: "lorcana.effect.resolve.choiceSelection", values }],
        detail: () => message,
        hidden: [revealedCardId],
      };
    }

    case "lorcana.outcome.cardsPutOnBottom": {
      const { playerId, cardIds } = message.values;
      const hidden = cardIds.filter(isHidden);
      if (hidden.length === 0) return undefined;
      const known = cardIds.filter((cardId) => !isHidden(cardId));
      return {
        public: [
          ...(known.length > 0
            ? [{ key: message.key, values: { playerId, cardIds: known } } as const]
            : []),
          {
            key: "lorcana.outcome.privateCardsPutOnBottom",
            values: { playerId, amount: hidden.length },
          },
        ],
        detail: (ids) => ({ key: message.key, values: { playerId, cardIds: ids } }),
        hidden,
      };
    }

    case "lorcana.outcome.cardReturnedToHand": {
      const { playerId, cardId } = message.values;
      if (!isHidden(cardId)) return undefined;
      return {
        public: [{ key: "lorcana.outcome.privateCardReturnedToHand", values: { playerId } }],
        detail: () => message,
        hidden: [cardId],
      };
    }

    case "lorcana.outcome.cardInked":
    case "lorcana.outcome.cardInkedExerted": {
      const { playerId, cardId } = message.values;
      if (!isHidden(cardId)) return undefined;
      return {
        public: [
          {
            key:
              message.key === "lorcana.outcome.cardInked"
                ? "lorcana.outcome.privateCardInked"
                : "lorcana.outcome.privateCardInkedExerted",
            values: { playerId: visibility.ownerOf(cardId) ?? playerId },
          },
        ],
        detail: () => message,
        hidden: [cardId],
      };
    }

    default:
      return undefined;
  }
}

type TargetsMessage = Extract<LorcanaLogMessage, { values: { targets: LogTargetId[] } }>;

function splitTargets(
  message: TargetsMessage,
  targets: readonly LogTargetId[],
  isHidden: (id: string) => boolean,
): SplitMessage | undefined {
  const hidden = targets.filter((target): target is CardInstanceId => isHidden(target));
  if (hidden.length === 0) return undefined;
  const known = targets.filter((target) => !isHidden(target));
  const { playerId } = message.values;
  const sourceCardId =
    "sourceId" in message.values ? message.values.sourceId : message.values.sourceCardId;
  const named =
    known.length > 0
      ? ({ ...message, values: { ...message.values, targets: known } } as LorcanaLogMessage)
      : withoutTargets(message);
  return {
    public: [
      ...(named ? [named] : []),
      {
        key: "lorcana.effect.resolve.privateCardsChosen",
        values: { playerId, sourceCardId, amount: hidden.length },
      },
    ],
    detail: (cardIds) => ({
      key: "lorcana.private.effect.resolve.cardsChosen.detail",
      values: { playerId, sourceCardId, cardIds },
    }),
    hidden,
  };
}

/** The same sentence without its targets, if there is one; the count then says the rest. */
function withoutTargets(message: TargetsMessage): LorcanaLogMessage | undefined {
  switch (message.key) {
    case "lorcana.bag.resolve.completed.targets": {
      const { playerId, sourceId } = message.values;
      return { key: "lorcana.bag.resolve.completed", values: { playerId, sourceId } };
    }
    case "lorcana.bag.resolve.completed.targets.named": {
      const { playerId, sourceId, abilityName } = message.values;
      return {
        key: "lorcana.bag.resolve.completed.named",
        values: { playerId, sourceId, abilityName },
      };
    }
    case "lorcana.bag.resolve.pending.named.targets": {
      const { playerId, sourceId, abilityName } = message.values;
      return {
        key: "lorcana.bag.resolve.pending.named",
        values: { playerId, sourceId, abilityName },
      };
    }
    case "lorcana.effect.resolve.optionalSelection.accepted.targets": {
      const { playerId, sourceCardId } = message.values;
      return {
        key: "lorcana.effect.resolve.optionalSelection.accepted",
        values: { playerId, sourceCardId },
      };
    }
    case "lorcana.effect.resolve.optionalSelection.accepted.targets.named":
    case "lorcana.effect.resolve.optionalSelection.freePlay.named": {
      const { playerId, sourceCardId, abilityName } = message.values;
      return {
        key: "lorcana.effect.resolve.optionalSelection.accepted.named",
        values: { playerId, sourceCardId, abilityName },
      };
    }
    default:
      return undefined;
  }
}
