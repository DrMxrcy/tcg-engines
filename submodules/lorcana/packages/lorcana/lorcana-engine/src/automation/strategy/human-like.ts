import { createFastRolloutRandom } from "../fast-rollout";
import type {
  AutomatedActionCandidateSummary,
  AutomatedActionFamily,
  AutomatedActionPlanningContext,
  AutomatedActionStrategy,
} from "../types";
import { canActorReachLoreGoalByQuesting } from "./common";
import { estimateMoveValue } from "./move-value";

/** Prompts the game waits on. A weaker player still answers them, and answers them as well as it can. */
const MANDATORY_FAMILIES: ReadonlySet<AutomatedActionFamily> = new Set([
  "chooseWhoGoesFirst",
  "alterHand",
  "resolveBag",
  "resolveEffect",
]);

/** How far off a player with strength 0 judges a move, in points (3 are about one lore). */
const MAX_MISJUDGEMENT = 6;
/** What the strategy's own choice is ahead of a move of the same value. */
const CLOSE_CALL = 0.5;

/** Habits of a beginner: each is the chance, from 0 to 1, that the player has it this turn. */
export interface HumanLikeHabits {
  /** Inks after playing and questing, so the extra ink does not pay for a dearer card. */
  inkLate?: number;
  /** Does not see that a card in hand can be shifted. */
  missShift?: number;
  /** Quests with everyone before looking at challenges and cards to play. */
  questFirst?: number;
}

export interface HumanLikePlayOptions {
  /** From 0 (a beginner) to 1 (the strategy itself, move for move). */
  strength: number;
  /** Seeds the mistakes. Use another seed for each game; the same one gives the same game. */
  seed: number | string;
  habits?: HumanLikeHabits;
}

/** A fixed draw in (0, 1) for one thing in one turn, so a player does not change its mind mid-turn. */
function draw(seed: string, what: string): number {
  const random = createFastRolloutRandom(`${seed}|${what}`);
  random();
  return Math.min(1 - 1e-9, Math.max(1e-9, random()));
}

/** Whether the player has a habit this turn. */
const hasHabit = (habits: HumanLikeHabits, habit: keyof HumanLikeHabits, seed: string): boolean =>
  draw(seed, habit) < (habits[habit] ?? 0);

const isShift = ({ candidate }: AutomatedActionCandidateSummary): boolean =>
  candidate.family === "playCard" &&
  typeof candidate.cost === "object" &&
  candidate.cost.cost === "shift";

/** The habits that are about the order of a turn. They come last, so that no misjudged move undoes them. */
function orderByHabits(
  summaries: readonly AutomatedActionCandidateSummary[],
  habits: HumanLikeHabits,
  seed: string,
): AutomatedActionCandidateSummary[] {
  const putLast = (
    list: readonly AutomatedActionCandidateSummary[],
    isLast: (summary: AutomatedActionCandidateSummary) => boolean,
  ) => [...list.filter((summary) => !isLast(summary)), ...list.filter(isLast)];

  let result = [...summaries];
  if (hasHabit(habits, "inkLate", seed)) {
    result = putLast(result, ({ family }) => family === "putCardIntoInkwell");
  }
  if (hasHabit(habits, "questFirst", seed)) {
    result = putLast(result, ({ family }) => family !== "quest");
  }
  return result;
}

/**
 * Orders the moves as a player of this strength sees them. Every move is
 * misjudged by a random amount that stays the same all turn, so a move that is
 * nearly as good is often preferred and a bad one seldom. Ending the turn is one
 * of the moves: what looks worse than that is left out.
 */
function misjudge(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
  spread: number,
  seed: string,
): AutomatedActionCandidateSummary[] {
  const valued = summaries.map((summary) => ({
    ...summary,
    value: estimateMoveValue(context, summary.candidate),
  }));
  const best = valued[0]?.value ?? 0;
  const seen = (value: number, isBest: boolean, key: string): number => {
    const loss = isBest ? 0 : Math.max(0, best - value) + CLOSE_CALL;
    // With this noise a move is picked with a chance that falls by e for each `spread` points lost.
    return -loss - spread * Math.log(-Math.log(draw(seed, key)));
  };
  const endTurn =
    context.canPassTurn === false ? Number.NEGATIVE_INFINITY : seen(0, false, "end the turn");
  return valued
    .map((summary, index) => ({
      seen: seen(summary.value, index === 0, summary.stableKey),
      summary,
    }))
    .filter((entry) => entry.seen > endTurn)
    .sort((left, right) => right.seen - left.seen)
    .map(({ summary }) => summary);
}

/**
 * Plays a strategy below full strength, the way a person does: close calls go
 * wrong often, blunders are rare, a quest that wins is always seen and prompts
 * are always answered. Uses only what the strategy itself may see. An empty
 * list ends the turn, and is returned only when the turn may end.
 */
export function createHumanLikeStrategy(
  strategy: AutomatedActionStrategy,
  options: HumanLikePlayOptions,
): AutomatedActionStrategy {
  const { habits = {}, seed, strength } = options;
  if (!(strength >= 0 && strength <= 1)) {
    throw new Error(`createHumanLikeStrategy: strength must be from 0 to 1 (got ${strength})`);
  }
  const spread = MAX_MISJUDGEMENT * (1 - strength);

  return {
    ...strategy,
    name: `${strategy.name}+human-like(${strength})`,
    summarizeCandidates(context, candidates) {
      const ranked = strategy.summarizeCandidates(context, candidates);
      if (
        ranked.some(({ family }) => MANDATORY_FAMILIES.has(family)) ||
        canActorReachLoreGoalByQuesting(context)
      ) {
        return ranked;
      }
      const turnSeed = `${seed}|${context.actorId}|${context.turnNumber}`;
      const considered = hasHabit(habits, "missShift", turnSeed)
        ? ranked.filter((summary) => !isShift(summary))
        : ranked;
      // Only a Shift was left: without it nothing is, and the turn may not be allowed to end.
      const moves = considered.length === 0 && context.canPassTurn === false ? ranked : considered;
      const seen = spread === 0 ? moves : misjudge(context, moves, spread, turnSeed);
      return orderByHabits(seen, habits, turnSeed);
    },
  };
}
