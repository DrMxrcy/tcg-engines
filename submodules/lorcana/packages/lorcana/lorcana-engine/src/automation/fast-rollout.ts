/**
 * Fast rollouts: play a position forward with a cheap, seeded policy.
 *
 * A rollout enumerates validated candidates for the current actor (by default
 * without deck profiling or strategy scoring), lets the policy pick one, and
 * applies it directly. No rules are changed: every step goes through the same
 * move validation and execution as a normal automated action.
 */

import type { CommandResult, PlayerId } from "#core";
import type {
  AutomatedActionCandidate,
  AutomatedActionEnumerationOptions,
  AutomatedActionEnumerationResult,
  AutomatedActionStrategy,
} from "./types";

/** Context handed to a custom rollout policy for one decision. */
export interface FastRolloutDecisionContext {
  actorId: PlayerId;
  /** Validated candidates for the actor, in the enumeration order of the rollout. */
  candidates: readonly AutomatedActionCandidate[];
  /** Seeded generator in [0, 1); use it instead of Math.random to stay deterministic. */
  random: () => number;
  step: number;
  turnNumber: number;
}

/**
 * How the rollout picks each action.
 * - `random`: a seeded uniform pick among the enumerated candidates.
 * - `first`: the first candidate in enumeration order (deterministic, no RNG).
 * - `strategy`: the first candidate after full strategy scoring (the normal bot's
 *   choice; slower because it builds deck profiles every step).
 * - `custom`: your own function; return a candidate, its index, or `"pass"`.
 * - `ismcts`: information-set Monte Carlo tree search (see
 *   `FastRolloutIsmctsPolicy`). Needs a server host: `LorcanaServer.fastRollout`.
 */
export type FastRolloutPolicy =
  | { kind: "random" }
  | { kind: "first" }
  | { kind: "strategy"; strategy?: AutomatedActionStrategy }
  | {
      kind: "custom";
      choose(
        context: FastRolloutDecisionContext,
      ): AutomatedActionCandidate | number | "pass" | undefined;
    }
  | FastRolloutIsmctsPolicy;

/**
 * Opt-in search policy: at each decision the acting seat samples the hidden
 * cards it cannot see (determinization), tries its candidates on the sampled
 * copies with short seeded rollouts, and plays the most-visited candidate.
 * Strength and cost grow with `iterations`. Deterministic under a seed.
 */
export interface FastRolloutIsmctsPolicy {
  kind: "ismcts";
  /** Sampled playouts per decision. */
  iterations: number;
  /** Seeds the search. Default: the rollout's `seed`. */
  seed?: number | string;
  /** Turns each playout covers, the current turn included. Default 6. */
  rolloutMaxTurns?: number;
  /** How playouts pick their moves. Default `random`. */
  rolloutPolicy?: "random" | "first";
}

/** One card in the hand a mulligan callback decides on. */
export interface FastRolloutMulliganCard {
  instanceId: string;
  definitionId: string;
}

/**
 * Answers a player's mulligan instead of the rollout policy.
 * - `hand`: the player's opening hand.
 * - `deck`: the definition ids left in the player's deck, sorted (the
 *   composition only, never the order, so no hidden draw leaks).
 * - `onPlay`: the player goes first.
 * Return the instance ids from `hand` to put on the bottom of the deck
 * (an empty array keeps all seven).
 */
export type FastRolloutMulligan = (
  hand: readonly FastRolloutMulliganCard[],
  deck: readonly string[],
  onPlay: boolean,
  playerId: PlayerId,
) => readonly string[];

/** What a mulligan callback is shown, read from the host. */
export interface FastRolloutMulliganView {
  hand: FastRolloutMulliganCard[];
  deck: string[];
  onPlay: boolean;
}

export interface FastRolloutOptions {
  /** Seeds the policy's random generator. Same position + same seed = same rollout. */
  seed: number | string;
  /** Stop once this many turns have started after the starting turn. */
  maxTurns?: number;
  /** Stop once the turn number is greater than this (play through turn N). */
  untilTurn?: number;
  /** Hard cap on applied actions (passes included). Default 5000. */
  maxSteps?: number;
  /**
   * Actions the actor may take in one turn before the rollout passes for it.
   * Guards against loops of free moves. Default 60.
   */
  maxActionsPerTurn?: number;
  /** Default `{ kind: "random" }`. */
  policy?: FastRolloutPolicy;
  /** Forwarded to candidate enumeration. */
  searchCaps?: AutomatedActionEnumerationOptions["searchCaps"];
  /**
   * Answers every mulligan decision of the rollout (both players) instead of
   * the policy. Absent, the policy picks among the enumerated mulligan
   * candidates as before.
   */
  mulligan?: FastRolloutMulligan;
}

export type FastRolloutStopReason =
  | "game-ended"
  | "max-turns"
  | "max-steps"
  | "blocked"
  | "no-actor";

/** Summary of a rollout. Carries no card identities, so nothing hidden leaks. */
export interface FastRolloutResult {
  stopReason: FastRolloutStopReason;
  /** Actions applied, passes included. */
  steps: number;
  passes: number;
  /** Candidates whose execution was rejected and skipped. */
  failedExecutions: number;
  startTurn: number;
  endTurn: number;
  winner?: PlayerId;
  lore: Record<string, number>;
}

/** What a rollout needs from the engine. Implemented by LorcanaServer. */
export interface FastRolloutHost {
  enumerate(options: AutomatedActionEnumerationOptions): AutomatedActionEnumerationResult;
  execute(actorId: PlayerId, candidate: AutomatedActionCandidate): CommandResult;
  getCurrentActorId(): PlayerId | undefined;
  getLore(): Record<string, number>;
  getTurnNumber(): number;
  getWinner(): PlayerId | undefined;
  hasGameEnded(): boolean;
  passTurn(actorId: PlayerId): CommandResult;
  /** The actor's mulligan view; needed only for `FastRolloutOptions.mulligan`. */
  getMulliganView?(actorId: PlayerId): FastRolloutMulliganView;
}

const DEFAULT_MAX_STEPS = 5000;
const DEFAULT_MAX_ACTIONS_PER_TURN = 60;
const MAX_EXECUTION_RETRIES = 3;

/** FNV-1a 32-bit hash of the seed, then mulberry32. */
export function createFastRolloutRandom(seed: number | string): () => number {
  let hash = 0x811c9dc5;
  const text = String(seed);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pickCandidate(
  policy: FastRolloutPolicy,
  context: FastRolloutDecisionContext,
): AutomatedActionCandidate | "pass" {
  const { candidates } = context;
  if (candidates.length === 0) {
    return "pass";
  }
  switch (policy.kind) {
    case "first":
    case "strategy":
      return candidates[0] as AutomatedActionCandidate;
    case "random":
      return candidates[
        Math.floor(context.random() * candidates.length)
      ] as AutomatedActionCandidate;
    case "ismcts":
      throw new Error(
        "fastRollout: the ismcts policy needs a server host; call LorcanaServer.fastRollout",
      );
    case "custom": {
      const choice = policy.choose(context);
      if (choice === undefined || choice === "pass") {
        return "pass";
      }
      if (typeof choice === "number") {
        return candidates[choice] ?? "pass";
      }
      return choice;
    }
  }
}

/** The alterHand candidate for the mulligan callback's answer. */
function mulliganCandidate(
  host: FastRolloutHost,
  actorId: PlayerId,
  mulligan: FastRolloutMulligan,
): AutomatedActionCandidate {
  if (!host.getMulliganView) {
    throw new Error("fastRollout: this host cannot show a mulligan callback the hand");
  }
  const view = host.getMulliganView(actorId);
  const answer = mulligan(
    view.hand.map((card) => ({ ...card })),
    [...view.deck],
    view.onPlay,
    actorId,
  );
  const inHand = new Set(view.hand.map((card) => card.instanceId));
  const cardsToMulligan: string[] = [];
  for (const instanceId of answer) {
    if (!inHand.has(instanceId)) {
      throw new Error(`fastRollout: mulligan callback returned '${instanceId}', not in the hand`);
    }
    if (!cardsToMulligan.includes(instanceId)) {
      cardsToMulligan.push(instanceId);
    }
  }
  return {
    family: "alterHand",
    cardsToMulligan: cardsToMulligan as Extract<
      AutomatedActionCandidate,
      { family: "alterHand" }
    >["cardsToMulligan"],
    plan:
      cardsToMulligan.length === 0
        ? "keep-all"
        : cardsToMulligan.length === view.hand.length
          ? "full-mulligan"
          : "structural-mulligan",
  };
}

export function runFastRollout(
  host: FastRolloutHost,
  options: FastRolloutOptions,
): FastRolloutResult {
  const policy = options.policy ?? { kind: "random" };
  const random = createFastRolloutRandom(options.seed);
  const maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
  const maxActionsPerTurn = options.maxActionsPerTurn ?? DEFAULT_MAX_ACTIONS_PER_TURN;
  const startTurn = host.getTurnNumber();
  const lastTurn =
    options.untilTurn ??
    (options.maxTurns !== undefined ? startTurn + options.maxTurns - 1 : undefined);
  const enumerationOptions: AutomatedActionEnumerationOptions =
    policy.kind === "strategy"
      ? { ordering: "strategy", strategy: policy.strategy, searchCaps: options.searchCaps }
      : { ordering: "enumeration", searchCaps: options.searchCaps };

  let steps = 0;
  let passes = 0;
  let failedExecutions = 0;
  let stopReason: FastRolloutStopReason = "max-steps";
  // Counted per player: another player's decision in between doesn't restart the count.
  const actionsThisTurn = new Map<PlayerId, number>();
  const countAction = (actorId: PlayerId): void => {
    actionsThisTurn.set(actorId, (actionsThisTurn.get(actorId) ?? 0) + 1);
  };
  let actionTurn = startTurn;

  while (steps < maxSteps) {
    if (host.hasGameEnded()) {
      stopReason = "game-ended";
      break;
    }
    const turnNumber = host.getTurnNumber();
    if (lastTurn !== undefined && turnNumber > lastTurn) {
      stopReason = "max-turns";
      break;
    }
    const actorId = host.getCurrentActorId();
    if (!actorId) {
      stopReason = "no-actor";
      break;
    }
    if (turnNumber !== actionTurn) {
      actionTurn = turnNumber;
      actionsThisTurn.clear();
    }

    const remaining = [...host.enumerate(enumerationOptions).candidates];
    if (options.mulligan && remaining.some((candidate) => candidate.family === "alterHand")) {
      const result = host.execute(actorId, mulliganCandidate(host, actorId, options.mulligan));
      if (!result.success) {
        throw new Error(
          `fastRollout: the mulligan callback's answer was refused (${result.error})`,
        );
      }
      steps += 1;
      countAction(actorId);
      continue;
    }
    let applied = false;
    let attempts = 0;
    while (!applied && remaining.length > 0 && attempts < MAX_EXECUTION_RETRIES) {
      if ((actionsThisTurn.get(actorId) ?? 0) >= maxActionsPerTurn) {
        break;
      }
      const choice = pickCandidate(policy, {
        actorId,
        candidates: remaining,
        random,
        step: steps,
        turnNumber,
      });
      if (choice === "pass") {
        break;
      }
      attempts += 1;
      const result = host.execute(actorId, choice);
      if (result.success) {
        applied = true;
        break;
      }
      failedExecutions += 1;
      const index = remaining.indexOf(choice);
      if (index >= 0) {
        remaining.splice(index, 1);
      } else {
        break;
      }
    }

    if (applied) {
      steps += 1;
      countAction(actorId);
      continue;
    }

    const passResult = host.passTurn(actorId);
    if (passResult.success) {
      steps += 1;
      passes += 1;
      continue;
    }

    // Passing is refused (a decision is pending). Take any candidate that works.
    let forced = false;
    for (const candidate of remaining) {
      const result = host.execute(actorId, candidate);
      if (result.success) {
        forced = true;
        break;
      }
      failedExecutions += 1;
    }
    if (!forced) {
      stopReason = "blocked";
      break;
    }
    steps += 1;
    countAction(actorId);
  }

  const winner = host.getWinner();
  if (host.hasGameEnded() && stopReason !== "game-ended") {
    stopReason = "game-ended";
  }

  return {
    stopReason,
    steps,
    passes,
    failedExecutions,
    startTurn,
    endTurn: host.getTurnNumber(),
    ...(winner ? { winner } : {}),
    lore: host.getLore(),
  };
}
