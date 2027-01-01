/**
 * Turn lookahead: an opt-in, stronger choice for one decision of a bot.
 *
 * Each plausible move of the strategy is tried on a copy of the game in which
 * the cards the seat cannot see are dealt again at random, and the opponents'
 * unseen cards are guessed, because the seat does not know their decks. On the copy the
 * strategy plays the rest of the turn and the opponents' next turns, and the
 * board is scored. The strategy's own move is kept unless another one is
 * clearly better: without that condition the lookahead lost to the plain bot
 * (plan 406).
 *
 * The work is counted in steps of the copies, so the same seed and limit give
 * the same move on every machine. The player also keeps a time limit for a whole
 * turn, because a few cards make a step several times dearer. The real server
 * is only read.
 */

import {
  createRecordCardInstanceRegistry,
  type CardInstanceRecord,
  type MatchStaticResources,
  type PlayerId,
} from "#core";
import type { LorcanaCardsMaps } from "../engine-initialization";
import type { LorcanaServer } from "../lorcana-server";
import { filterPlayersInGame } from "../runtime-moves/state/player-removal";
import type { LorcanaG, LorcanaMatchState } from "../types";
import { createFastRolloutRandom, type FastRolloutPolicy } from "./fast-rollout";
import { createDeterminizedServer, relabelIds, sampleHiddenCards } from "./ismcts-policy";
import {
  CARD_IN_HAND_VALUE,
  INK_VALUE,
  LORE_VALUE,
  OTHER_PERMANENT_VALUE,
  getCharacterValue,
} from "./strategy/move-value";
import type {
  AutomatedActionCandidate,
  AutomatedActionFamily,
  AutomatedActionStrategy,
} from "./types";

/** A move of the turn: a candidate, or ending the turn. */
export type TurnLookaheadChoice = AutomatedActionCandidate | "pass";

export interface TurnLookaheadOptions {
  /** The bot that is improved. It also plays the copies, for every seat. */
  strategy: AutomatedActionStrategy;
  /** Seeds the dealt cards together with the public position. Default 0. */
  seed?: number | string;
  /**
   * The most steps (moves played on copies) this decision may take. The search
   * stops at the limit and keeps what it has. Default 200.
   */
  maxSteps?: number;
  /**
   * Asked before each playout: true stops the search, which keeps what it has.
   * For a time limit. Left out, only `maxSteps` counts and the same seed always
   * gives the same move.
   */
  shouldStop?: () => boolean;
  /** How often the hidden cards are dealt. Default 1. */
  deals?: number;
  /**
   * Deal the opponents' real unseen deck lists. Default false: a seat does not
   * know those, so their unseen cards are guessed (see `guessUnseenCards`).
   */
  openDeckLists?: boolean;
  /** Turns played after the current one. Default 1: the opponent's next turn. */
  turnsAhead?: number;
  /** Points a move must be better than the strategy's own (3 are about one lore). Default 3. */
  neededGain?: number;
  /** The actor's candidates, best first. Default: enumerated with `strategy`. */
  candidates?: readonly AutomatedActionCandidate[];
}

export interface TurnLookaheadResult {
  /** The seat that decides; absent when no actor could be resolved. */
  actorId?: PlayerId;
  choice: TurnLookaheadChoice;
  /** Steps played on copies. Never more than `maxSteps`. */
  steps: number;
  /** The mean score of each move that was played out on every deal counted, the strategy's own first. */
  scores: { choice: TurnLookaheadChoice; score: number }[];
}

const DEFAULT_MAX_STEPS = 200;
const DEFAULT_NEEDED_GAIN = 3;
const GAME_VALUE = 1000;
const MAX_MOVES = 7;
/** How many moves of one family are tried; of every other family, one. */
const MOVES_PER_FAMILY: Partial<Record<AutomatedActionFamily, number>> = {
  challenge: 2,
  playCard: 3,
};

/** Prompts the game waits on: the strategy answers them. */
const MANDATORY_FAMILIES: ReadonlySet<AutomatedActionFamily> = new Set([
  "chooseWhoGoesFirst",
  "alterHand",
  "resolveBag",
  "resolveEffect",
]);

function pickPlausibleMoves(
  candidates: readonly AutomatedActionCandidate[],
): AutomatedActionCandidate[] {
  const tried = new Map<AutomatedActionFamily, number>();
  return candidates
    .filter(({ family }) => {
      const count = tried.get(family) ?? 0;
      tried.set(family, count + 1);
      return count < (MOVES_PER_FAMILY[family] ?? 1);
    })
    .slice(0, MAX_MOVES);
}

/** What the copies use to look up which card an instance is. */
interface CardLookup {
  cardsMaps: LorcanaCardsMaps;
  staticResources: MatchStaticResources;
}

/**
 * The card lookup with every opposing card the seat has not seen replaced by a
 * guess: half of the time a card that opponent has shown, else a card of the
 * actor's own deck, which stands for an ordinary deck. Both are things the seat
 * knows; the match's card catalog is not, because it can hold just these decks.
 */
function guessUnseenCards(
  server: LorcanaServer,
  actorId: PlayerId,
  unseen: ReadonlyMap<string, readonly string[]>,
  seed: string,
): CardLookup {
  const cardsMaps = server.getCardsMaps();
  const { staticResources } = server;
  const definitionsOf = (ids: readonly string[]) =>
    ids.flatMap((id) => cardsMaps.cardInstances[id] ?? []).toSorted();
  const ownDeck = definitionsOf(cardsMaps.owners[actorId] ?? []);
  const random = createFastRolloutRandom(`${seed}|guess`);
  const pick = (from: readonly string[]) => from[Math.floor(random() * from.length)];
  const guessed = new Map<string, CardInstanceRecord>();
  for (const [ownerID, ids] of unseen) {
    if (ownerID === actorId) {
      continue;
    }
    const hidden = new Set(ids);
    const shown = definitionsOf((cardsMaps.owners[ownerID] ?? []).filter((id) => !hidden.has(id)));
    for (const instanceId of ids) {
      const definitionId = pick(shown.length > 0 && random() < 0.5 ? shown : ownDeck);
      if (definitionId !== undefined) {
        guessed.set(instanceId, { instanceId, definitionId, ownerID });
      }
    }
  }

  const cardInstances = { ...cardsMaps.cardInstances };
  const records: Record<string, CardInstanceRecord> = {};
  for (const [ownerID, ids] of Object.entries(cardsMaps.owners)) {
    for (const instanceId of ids) {
      const record = guessed.get(instanceId) ?? {
        ...staticResources.instances.get(instanceId),
        instanceId,
        definitionId: cardInstances[instanceId] ?? "",
        ownerID,
      };
      records[instanceId] = record;
      cardInstances[instanceId] = record.definitionId;
    }
  }
  return {
    cardsMaps: { ...cardsMaps, cardInstances },
    staticResources: {
      ...staticResources,
      instances: createRecordCardInstanceRegistry(staticResources.instances.ref, records),
    },
  };
}

/** One player's side in points: lore, cards in play, cards in hand and ink. */
function scorePlayer(server: LorcanaServer, playerId: PlayerId): number {
  const { G, ctx } = server.getState() as LorcanaMatchState;
  const { cardMeta, zoneCards } = ctx.zones.private;
  const { cardInstances } = server.getCardsMaps();
  const inPlay = (zoneCards[`play:${playerId}`] ?? []).reduce((total, cardId) => {
    const definition = server.staticResources.cards.get(cardInstances[cardId] ?? "");
    return (
      total +
      (definition?.cardType === "character"
        ? getCharacterValue({
            ...definition,
            damage: (cardMeta[cardId] as { damage?: number } | undefined)?.damage,
          })
        : OTHER_PERMANENT_VALUE)
    );
  }, 0);
  return (
    LORE_VALUE * ((G as LorcanaG).lore[playerId] ?? 0) +
    inPlay +
    CARD_IN_HAND_VALUE * (zoneCards[`hand:${playerId}`]?.length ?? 0) +
    INK_VALUE * (zoneCards[`inkwell:${playerId}`]?.length ?? 0)
  );
}

/** The actor's side against the best opponent still in the game. */
function scorePosition(server: LorcanaServer, actorId: PlayerId): number {
  const winner = server.getWinner();
  if (winner) {
    return winner === actorId ? GAME_VALUE : -GAME_VALUE;
  }
  const { G, ctx } = server.getState() as LorcanaMatchState;
  const inGame = filterPlayersInGame(G as LorcanaG, ctx.playerIds as PlayerId[]);
  if (!inGame.includes(actorId)) {
    return -GAME_VALUE;
  }
  const opponents = inGame.filter((id) => id !== actorId).map((id) => scorePlayer(server, id));
  return scorePlayer(server, actorId) - Math.max(0, ...opponents);
}

/**
 * Picks the current actor's move with a lookahead, for a stronger bot. Gives
 * the strategy's own move when a prompt waits, when there is no choice, and
 * when the work limit is too small to compare anything.
 */
export function chooseTurnLookaheadMove(
  server: LorcanaServer,
  options: TurnLookaheadOptions,
): TurnLookaheadResult {
  const { strategy, deals = 1, neededGain = DEFAULT_NEEDED_GAIN, turnsAhead = 1 } = options;
  const maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
  for (const [name, value] of Object.entries({ deals, maxSteps, turnsAhead })) {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`chooseTurnLookaheadMove: ${name} must be a whole number (got ${value})`);
    }
  }
  const actorId = server.getCurrentActorId();
  const candidates =
    options.candidates ??
    server.enumerateAutomatedActionsForCurrentActor({ ordering: "strategy", strategy }).candidates;
  const own: TurnLookaheadChoice = candidates[0] ?? "pass";
  if (
    !actorId ||
    candidates.length === 0 ||
    candidates.some(({ family }) => MANDATORY_FAMILIES.has(family))
  ) {
    return { actorId, choice: own, scores: [], steps: 0 };
  }

  const state = server.getState() as LorcanaMatchState;
  const { turn } = state.ctx.status;
  const lastTurn = (turn ?? 1) + turnsAhead;
  // Only what the seat can see, so equal seen positions are searched alike.
  const context = `${String(options.seed ?? 0)}|lookahead|${actorId}|${turn}|${state.ctx._stateID}`;
  const policy: FastRolloutPolicy = { kind: "strategy", strategy };
  let steps = 0;
  let copies = 0;

  /** The score of a move on one deal; nothing when it is refused or the work runs out. */
  const playOut = (
    move: TurnLookaheadChoice,
    deal: ReturnType<typeof sampleHiddenCards> & CardLookup,
    seed: string,
  ): "no-work-left" | "refused" | number => {
    if (steps >= maxSteps || options.shouldStop?.()) {
      return "no-work-left";
    }
    const copied = structuredClone(deal.state);
    // Engine caches are keyed by match id, so each copy has its own.
    copied.ctx.matchID = `${deal.state.ctx.matchID}#${copies}`;
    copies += 1;
    const copy = createDeterminizedServer(server, copied, deal.cardsMaps, deal.staticResources);
    steps += 1;
    const applied =
      move === "pass"
        ? copy.fastRollout({
            maxSteps: 1,
            policy: { kind: "custom", choose: () => "pass" },
            seed,
          }).passes === 1
        : copy.executeAutomatedActionCandidateForCurrentActor(
            relabelIds(move, deal.relabel) as AutomatedActionCandidate,
            { actorId },
          ).success;
    if (!applied) {
      return "refused";
    }
    if (!copy.hasGameEnded()) {
      if (steps >= maxSteps) {
        return "no-work-left";
      }
      const rollout = copy.fastRollout({
        maxSteps: maxSteps - steps,
        policy,
        seed,
        untilTurn: lastTurn,
      });
      steps += rollout.steps;
      if (rollout.stopReason === "max-steps") {
        return "no-work-left";
      }
    }
    return scorePosition(copy, actorId);
  };

  let moves = [...pickPlausibleMoves(candidates), "pass" as const].map(
    (choice: TurnLookaheadChoice) => ({ choice, scores: [] as number[] }),
  );
  search: for (let index = 0; index < deals; index += 1) {
    const seed = `${context}|${index}`;
    const sample = sampleHiddenCards(server, actorId, seed);
    const lookup = options.openDeckLists
      ? { cardsMaps: server.getCardsMaps(), staticResources: server.staticResources }
      : guessUnseenCards(server, actorId, sample.unseen, seed);
    const deal = { ...sample, ...lookup };
    for (const move of moves) {
      const score = playOut(move.choice, deal, seed);
      if (score === "no-work-left") {
        break search;
      }
      if (score === "refused") {
        moves = moves.filter((other) => other !== move);
      } else {
        move.scores.push(score);
      }
    }
  }

  // A move counts on the deals both it and the strategy's own move were played on.
  const ownScores = moves.find(({ choice }) => choice === own)?.scores ?? [];
  const compared = moves.flatMap(({ choice, scores }) => {
    const count = Math.min(scores.length, ownScores.length);
    const mean = (values: readonly number[]) =>
      values.slice(0, count).reduce((total, value) => total + value, 0) / count;
    return count === 0
      ? []
      : [{ choice, gain: mean(scores) - mean(ownScores), score: mean(scores) }];
  });
  const best = compared.reduce<(typeof compared)[number] | undefined>(
    (leader, move) => (leader && leader.gain >= move.gain ? leader : move),
    undefined,
  );
  return {
    actorId,
    choice: best && best.gain >= neededGain && best.gain > 0 ? best.choice : own,
    scores: compared.map(({ choice, score }) => ({ choice, score })),
    steps,
  };
}

export interface TurnLookaheadPlayerOptions extends Omit<
  TurnLookaheadOptions,
  "candidates" | "maxSteps" | "shouldStop"
> {
  /** The most steps one decision may take. Default 200. */
  maxStepsPerDecision?: number;
  /** The most steps all decisions of one turn may take together. Default 400. */
  maxStepsPerTurn?: number;
  /**
   * The most time the decisions of one turn may think together, in milliseconds.
   * The playout that is running is finished, so a turn can take a few seconds
   * more. Default 12000. Use `Infinity` for games that must repeat exactly.
   */
  maxMsPerTurn?: number;
  /** The clock, in milliseconds. Default `Date.now`. */
  now?: () => number;
}

// A step takes 10 to 30 ms on an idle core, and up to 85 ms with some cards (plan 406).
const DEFAULT_MAX_STEPS_PER_TURN = 400;
const DEFAULT_MAX_MS_PER_TURN = 12_000;

/**
 * A player that uses the lookahead and keeps a work limit for the whole turn.
 * When the turn's work or time is used up it plays on with the strategy's own moves.
 * Make one per game and seat.
 */
export function createTurnLookaheadPlayer(options: TurnLookaheadPlayerOptions): {
  choose(
    server: LorcanaServer,
    candidates?: readonly AutomatedActionCandidate[],
  ): TurnLookaheadResult;
} {
  const perDecision = options.maxStepsPerDecision ?? DEFAULT_MAX_STEPS;
  const perTurn = options.maxStepsPerTurn ?? DEFAULT_MAX_STEPS_PER_TURN;
  const maxMs = options.maxMsPerTurn ?? DEFAULT_MAX_MS_PER_TURN;
  const now = options.now ?? Date.now;
  let turn: number | undefined;
  let stepsThisTurn = 0;
  let msThisTurn = 0;
  return {
    choose(server, candidates) {
      const currentTurn = server.getTurnNumber();
      if (currentTurn !== turn) {
        turn = currentTurn;
        stepsThisTurn = 0;
        msThisTurn = 0;
      }
      const startedAt = now();
      const result = chooseTurnLookaheadMove(server, {
        ...options,
        candidates,
        maxSteps: Math.min(perDecision, Math.max(0, perTurn - stepsThisTurn)),
        shouldStop: () => msThisTurn + now() - startedAt >= maxMs,
      });
      msThisTurn += now() - startedAt;
      stepsThisTurn += result.steps;
      return result;
    },
  };
}
