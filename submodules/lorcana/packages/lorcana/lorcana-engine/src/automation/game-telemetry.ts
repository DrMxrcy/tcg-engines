/**
 * Per-game telemetry for headless simulations.
 *
 * A collector observes every command a server processes (its published game
 * events and the state after it, through `LorcanaServer.onGameEvents`) and
 * keeps running per-player counts, so a summary never walks the move log.
 *
 * The summary names the cards in BOTH players' hands. It is meant for
 * self-play simulations where the caller owns both decks; never send it to a
 * player. `FastRolloutResult` itself stays free of card identities.
 */

import type { PlayerId, PublishedGameEvent } from "#core";
import type { LorcanaServer } from "../lorcana-server";
import type { LorcanaMatchState } from "../types";
import type { FastRolloutStopReason } from "./fast-rollout";

/**
 * Per-copy counts for one card definition in one player's game. Each category
 * is at most `seen`, but the categories can overlap for a copy that comes back
 * to hand: inked, returned from the inkwell to hand and then played counts as
 * both inked and played.
 */
export interface HeadlessCardTelemetry {
  /**
   * Copies that entered the player's hand at least once (opening hand,
   * mulligan redraws, draws, anything returned to hand). A copy counts once.
   */
  seen: number;
  /**
   * Copies played from the player's hand: characters, items, locations,
   * actions and songs, by any cost (ink, shift, singing, free plays from hand).
   * A copy moved from hand straight into play counts too (a shifted character
   * banished at once by inherited damage emits no play event). Plays from
   * anywhere else (discard, deck, under a card) do not count.
   */
  played: number;
  /** Copies put into the player's inkwell from their hand, by the ink action or an effect. */
  inked: number;
  /** Copies in the player's hand when the summary is taken that were never played nor inked. */
  deadInHand: number;
}

export interface HeadlessPlayerTelemetry {
  /**
   * Lore right after the player's own 4th turn ended (the state after the
   * command that passed the turn, end-of-turn effects included). Absent if
   * that turn never ended; a game won during a turn does not end that turn.
   */
  turn4Lore?: number;
  finalLore: number;
  /**
   * Own turns that ended with no card put into the inkwell from hand during
   * that turn while the player still held at least one inkable card in hand
   * (read from the state after the passing command).
   */
  inkStallTurns: number;
  /** Own turns started (the one the game ends in included). */
  ownTurns: number;
  /**
   * Lore right after each of the player's own turns ended, in order (same
   * reading as `turn4Lore`: `lorePerOwnTurn[3] === turn4Lore`). One entry per
   * ended own turn; the turn the game ends in is not ended and has no entry.
   */
  lorePerOwnTurn: number[];
  /**
   * Cards in the player's inkwell right after each of their own turns ended,
   * read like `lorePerOwnTurn` (same length).
   */
  inkPerOwnTurn: number[];
  /**
   * The game turn (`ctx.status.turn`) after whose command the player's lore
   * first reached their lore goal: the match rules' `loreToWin` (20 unless
   * changed, e.g. 15 in Pack Rush), or the per-player threshold in
   * `G.loreToWin` when an effect changed it. Read after every command, so a
   * goal reached mid-turn counts. Null if never reached.
   */
  loreGoalTurn: number | null;
  /** Keyed by card definition id; only definitions with a seen copy. */
  cards: Record<string, HeadlessCardTelemetry>;
}

/**
 * How a card left: `challenge` is a banish from challenge damage, `banish`
 * any other banish (an effect, damage resolved at once or at the game state
 * check, an ability cost), `discard` a card an effect made a player discard
 * from hand.
 */
export type HeadlessRemovalKind = "banish" | "challenge" | "discard";

export interface HeadlessRemovalRecord {
  kind: HeadlessRemovalKind;
  /**
   * The card that caused the removal: the other combatant in a challenge, or
   * the card whose effect banished or made discard. Null when no card caused
   * it: a game rule (a banish at the game state check with no cause) or a
   * cost the player paid (banishing a card to activate an ability).
   */
  actorDefinitionId: string | null;
  /** The actor card's owner; null with a null actor. */
  actorOwner: PlayerId | null;
  targetDefinitionId: string;
  targetOwner: PlayerId;
  /** The game turn the removal happened in. */
  turn: number;
}

export interface HeadlessGameTelemetry {
  winner?: PlayerId;
  /** The turn number when the summary is taken. */
  totalTurns: number;
  endReason: FastRolloutStopReason;
  /**
   * The last game turn after which a player who did not win had at least
   * the winner's lore (led or tied), read when each turn ended and, for the
   * turn the game ended in, from the final state. Null when there is no
   * winner (a drawn or unfinished game) or no other player ever led or tied
   * after a turn. With more than two players, any player other than the
   * winner counts.
   */
  decidedTurn: number | null;
  /** Every banish and effect discard observed, in order. */
  removals: HeadlessRemovalRecord[];
  players: Record<PlayerId, HeadlessPlayerTelemetry>;
}

export interface GameTelemetryCollector {
  /**
   * Start observing a server (once per collector). Attach before the first
   * command to see the opening hands drawn; attached later, the counts start
   * from the hands and turn at that moment. Undo or a restored snapshot
   * after attaching is not supported. Returns a detach function.
   */
  attach(server: LorcanaServer): () => void;
  /** The summary of what was observed, with the state of the server now. */
  summarize(endReason: FastRolloutStopReason): HeadlessGameTelemetry;
}

interface PlayerTracker {
  seen: Set<string>;
  played: Set<string>;
  inked: Set<string>;
  hand: readonly string[];
  ownTurns: number;
  endedTurns: number;
  inkStallTurns: number;
  inkedThisTurn: boolean;
  turn4Lore?: number;
  lorePerOwnTurn: number[];
  inkPerOwnTurn: number[];
  loreGoalTurn: number | null;
}

/** Every player's lore right after a game turn ended. */
interface TurnLoreSnapshot {
  turn: number;
  lore: Map<string, number>;
}

const DEFAULT_LORE_GOAL = 20;

/** The player of an owner-scoped zone id such as `hand:player_one`. */
function zonePlayer(
  zoneId: string | undefined,
  zone: "hand" | "inkwell" | "play",
): string | undefined {
  if (!zoneId || !zoneId.startsWith(`${zone}:`)) {
    return undefined;
  }
  return zoneId.slice(zone.length + 1);
}

function readHand(state: LorcanaMatchState, playerId: string): readonly string[] {
  return state.ctx.zones.private.zoneCards[`hand:${playerId}`] ?? [];
}

function readLore(state: LorcanaMatchState, playerId: string): number {
  return (state.G.lore as Record<string, number> | undefined)?.[playerId] ?? 0;
}

function readInk(state: LorcanaMatchState, playerId: string): number {
  return (state.ctx.zones.private.zoneCards[`inkwell:${playerId}`] ?? []).length;
}

/** The lore a player needs to win now, as the game state check reads it. */
function readLoreGoal(state: LorcanaMatchState, playerId: string): number {
  const G = state.G as {
    loreToWin?: Record<string, number>;
    matchRules?: { loreToWin?: number };
  };
  return G.loreToWin?.[playerId] ?? G.matchRules?.loreToWin ?? DEFAULT_LORE_GOAL;
}

function readTurn(state: LorcanaMatchState): { owner?: string; turn: number } {
  const status = state.ctx.status;
  return {
    owner: status.gameSegment === "mainGame" ? status.turnOwnerId : undefined,
    turn: status.turn ?? 0,
  };
}

/**
 * A telemetry collector for one game. Opt-in: attach it to a server, play
 * (e.g. `server.fastRollout`), then `summarize`. It only reads; the game
 * is the same with or without it.
 */
export function createGameTelemetryCollector(): GameTelemetryCollector {
  let server: LorcanaServer | undefined;
  const players = new Map<string, PlayerTracker>();
  let currentOwner: string | undefined;
  let currentTurn = 0;
  const firstFromZone = new Map<string, string>();
  const turnLore: TurnLoreSnapshot[] = [];
  const removals: HeadlessRemovalRecord[] = [];

  const ownerOf = (instanceId: string): PlayerId | undefined =>
    (server?.staticResources.instances.get(instanceId) as { ownerID?: string } | undefined)
      ?.ownerID as PlayerId | undefined;

  const recordRemoval = (
    kind: HeadlessRemovalKind,
    actorId: string | null,
    targetId: string,
    turn: number,
    fallbackOwner?: string,
  ) => {
    const targetOwner = ownerOf(targetId) ?? (fallbackOwner as PlayerId | undefined);
    if (targetOwner === undefined) {
      return;
    }
    const actorOwner = actorId === null ? undefined : ownerOf(actorId);
    const hasActor = actorId !== null && actorOwner !== undefined;
    removals.push({
      kind,
      actorDefinitionId: hasActor ? definitionOf(actorId) : null,
      actorOwner: hasActor ? actorOwner : null,
      targetDefinitionId: definitionOf(targetId),
      targetOwner,
      turn,
    });
  };

  const snapshotLore = (state: LorcanaMatchState): Map<string, number> =>
    new Map([...players.keys()].map((playerId) => [playerId, readLore(state, playerId)]));

  const tracker = (playerId: string): PlayerTracker => {
    let entry = players.get(playerId);
    if (!entry) {
      entry = {
        seen: new Set(),
        played: new Set(),
        inked: new Set(),
        hand: [],
        ownTurns: 0,
        endedTurns: 0,
        inkStallTurns: 0,
        inkedThisTurn: false,
        lorePerOwnTurn: [],
        inkPerOwnTurn: [],
        loreGoalTurn: null,
      };
      players.set(playerId, entry);
    }
    return entry;
  };

  const definitionOf = (instanceId: string): string =>
    server?.staticResources.instances.get(instanceId)?.definitionId ?? instanceId;

  const isInkable = (instanceId: string): boolean => {
    const definition = server?.staticResources.cards.get(definitionOf(instanceId)) as
      | { inkable?: boolean }
      | undefined;
    return definition?.inkable === true;
  };

  /** The player whose hand held the card when the command started. */
  const handHolder = (instanceId: string): string | undefined => {
    for (const [playerId, entry] of players) {
      if (entry.hand.includes(instanceId)) {
        return playerId;
      }
    }
    return undefined;
  };

  const syncHands = (state: LorcanaMatchState) => {
    for (const [playerId, entry] of players) {
      entry.hand = readHand(state, playerId);
      for (const instanceId of entry.hand) {
        entry.seen.add(instanceId);
      }
    }
  };

  const syncTurn = (state: LorcanaMatchState) => {
    const { owner, turn } = readTurn(state);
    if (owner === currentOwner && turn === currentTurn) {
      return;
    }
    if (currentOwner !== undefined) {
      const ended = tracker(currentOwner);
      ended.endedTurns += 1;
      const lore = readLore(state, currentOwner);
      if (ended.endedTurns === 4) {
        ended.turn4Lore = lore;
      }
      ended.lorePerOwnTurn.push(lore);
      ended.inkPerOwnTurn.push(readInk(state, currentOwner));
      turnLore.push({ turn: currentTurn, lore: snapshotLore(state) });
      if (!ended.inkedThisTurn && ended.hand.some(isInkable)) {
        ended.inkStallTurns += 1;
      }
    }
    if (owner !== undefined) {
      const started = tracker(owner);
      started.ownTurns += 1;
      started.inkedThisTurn = false;
    }
    currentOwner = owner;
    currentTurn = turn;
  };

  const syncLoreGoals = (state: LorcanaMatchState) => {
    for (const [playerId, entry] of players) {
      if (
        entry.loreGoalTurn === null &&
        readLore(state, playerId) >= readLoreGoal(state, playerId)
      ) {
        entry.loreGoalTurn = state.ctx.status.turn ?? 0;
      }
    }
  };

  const observe = (events: readonly PublishedGameEvent[], state: LorcanaMatchState) => {
    firstFromZone.clear();
    // The turn each event happened in: the command's turn until a new turn starts.
    let eventTurn = currentTurn;
    for (const { event } of events) {
      switch (event.kind) {
        case "TURN_STARTED": {
          eventTurn = event.turn;
          break;
        }
        case "CARD_MOVED": {
          if (!firstFromZone.has(event.cardId)) {
            firstFromZone.set(event.cardId, event.fromZone ?? "");
          }
          const toHand = zonePlayer(event.toZone, "hand");
          if (toHand !== undefined) {
            tracker(toHand).seen.add(event.cardId);
          }
          const fromHand = zonePlayer(event.fromZone, "hand");
          if (fromHand !== undefined && zonePlayer(event.toZone, "inkwell") !== undefined) {
            const entry = tracker(fromHand);
            entry.inked.add(event.cardId);
            entry.inkedThisTurn = true;
          }
          // Straight from hand into play is a play even when no play event
          // follows (a shifted character banished at once by inherited damage).
          if (fromHand !== undefined && zonePlayer(event.toZone, "play") !== undefined) {
            tracker(fromHand).played.add(event.cardId);
          }
          break;
        }
        case "CARDS_DRAWN": {
          const toHand = zonePlayer(event.toZone, "hand");
          if (toHand !== undefined) {
            for (const cardId of event.cardIds) {
              tracker(toHand).seen.add(cardId);
            }
          }
          break;
        }
        case "CUSTOM": {
          if (event.customType === "cardBanished") {
            const { cardId, sourceId, reason } = event.data;
            const kind = reason === "lethal damage from challenge" ? "challenge" : "banish";
            // A paid cost, or a state-based banish with no cause (its source is the card itself).
            const noActor =
              reason === "activated ability cost" ||
              (reason === "lethal damage (state-based)" && sourceId === cardId);
            recordRemoval(kind, noActor ? null : sourceId, cardId, eventTurn);
            break;
          }
          if (event.customType === "cardsDiscarded") {
            const { cardIds, sourceId, playerId } = event.data;
            for (const cardId of cardIds) {
              recordRemoval("discard", sourceId ?? null, cardId, eventTurn, playerId);
            }
            break;
          }
          if (event.customType !== "cardPlayed") {
            break;
          }
          const cardId = (event.data as { cardId?: string }).cardId;
          if (!cardId) {
            break;
          }
          // Where the card was when this command first moved it; a card the
          // command never moved before the play is where it started.
          const from = firstFromZone.get(cardId);
          const holder = from !== undefined ? zonePlayer(from, "hand") : handHolder(cardId);
          if (holder !== undefined) {
            tracker(holder).played.add(cardId);
          }
          break;
        }
        default:
          break;
      }
    }
    syncHands(state);
    syncLoreGoals(state);
    syncTurn(state);
  };

  return {
    attach(target) {
      if (server) {
        throw new Error("GameTelemetryCollector: already attached");
      }
      server = target;
      const state = target.getState() as LorcanaMatchState;
      for (const playerId of state.ctx.playerIds) {
        tracker(playerId);
      }
      syncHands(state);
      syncLoreGoals(state);
      const { owner, turn } = readTurn(state);
      currentOwner = owner;
      currentTurn = turn;
      if (owner !== undefined) {
        tracker(owner).ownTurns += 1;
      }
      return target.onGameEvents(observe);
    },

    summarize(endReason) {
      if (!server) {
        throw new Error("GameTelemetryCollector: not attached");
      }
      const state = server.getState() as LorcanaMatchState;
      const summary: HeadlessGameTelemetry = {
        totalTurns: state.ctx.status.turn ?? 0,
        endReason,
        decidedTurn: null,
        removals: removals.map((removal) => ({ ...removal })),
        players: {} as Record<PlayerId, HeadlessPlayerTelemetry>,
      };
      const winner = server.getWinner();
      if (winner) {
        summary.winner = winner;
        summary.decidedTurn = decidedTurnOf(winner, turnLore, {
          turn: summary.totalTurns,
          lore: snapshotLore(state),
        });
      }
      for (const [playerId, entry] of players) {
        const cards: Record<string, HeadlessCardTelemetry> = {};
        const card = (instanceId: string): HeadlessCardTelemetry => {
          const definitionId = definitionOf(instanceId);
          cards[definitionId] ??= { seen: 0, played: 0, inked: 0, deadInHand: 0 };
          return cards[definitionId];
        };
        for (const instanceId of entry.seen) {
          card(instanceId).seen += 1;
        }
        for (const instanceId of entry.played) {
          card(instanceId).played += 1;
        }
        for (const instanceId of entry.inked) {
          card(instanceId).inked += 1;
        }
        for (const instanceId of readHand(state, playerId)) {
          if (!entry.played.has(instanceId) && !entry.inked.has(instanceId)) {
            card(instanceId).deadInHand += 1;
          }
        }
        summary.players[playerId as PlayerId] = {
          ...(entry.turn4Lore !== undefined ? { turn4Lore: entry.turn4Lore } : {}),
          finalLore: readLore(state, playerId),
          inkStallTurns: entry.inkStallTurns,
          ownTurns: entry.ownTurns,
          lorePerOwnTurn: [...entry.lorePerOwnTurn],
          inkPerOwnTurn: [...entry.inkPerOwnTurn],
          loreGoalTurn: entry.loreGoalTurn,
          cards,
        };
      }
      return summary;
    },
  };
}

/**
 * The last turn after which a player other than the winner had at least the
 * winner's lore. `final` is the state when the summary is taken: the game
 * ended during that turn, so it never ended through a turn change.
 */
function decidedTurnOf(
  winner: string,
  ended: readonly TurnLoreSnapshot[],
  final: TurnLoreSnapshot,
): number | null {
  const snapshots = ended.at(-1)?.turn === final.turn ? ended : [...ended, final];
  for (let index = snapshots.length - 1; index >= 0; index--) {
    const { turn, lore } = snapshots[index]!;
    const winnerLore = lore.get(winner) ?? 0;
    for (const [playerId, playerLore] of lore) {
      if (playerId !== winner && playerLore >= winnerLore) {
        return turn;
      }
    }
  }
  return null;
}
