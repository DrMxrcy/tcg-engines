import type { CardInstanceId } from "#core";
import {
  getShiftRules,
  resolveShiftTargetCandidates,
} from "../../runtime-moves/rules/play-card-rules";
import type {
  AutomatedActionCandidate,
  AutomatedActionCandidateSummary,
  AutomatedActionPlanningContext,
} from "../types";
import {
  canActorReachLoreGoalByQuesting,
  createHeuristic,
  getAvailableInkForPlayer,
  getPrintedCost,
  getPrintedLore,
  getProjectedCard,
} from "./common";
import { getPlayCardNetCost } from "./families/play-card";

// What a play is worth, in ink. A play is worth the printed cost of its card.
/** A Shift onto a ready, dry character may act at once. */
const ACTS_NOW_WORTH = 0.5;
/** One lore: what a singer gives up by not questing. */
const LORE_WORTH = 1;
/** One card discarded to pay for a Shift. */
const DISCARD_WORTH = 2;
/** The most sets of plays one decision compares, so its time stays bounded. */
const MAX_COMPARED_SETS = 4000;
/** Ways to shift or sing one card that are compared, the best first. */
const MAX_WAYS_PER_CARD = 3;

type PlayCardCandidate = Extract<AutomatedActionCandidate, { family: "playCard" }>;

/** One way to play one card. */
interface PlayWay {
  cardId: string;
  ink: number;
  /** A Shift, or a song that is sung. */
  isLine: boolean;
  summary?: AutomatedActionCandidateSummary;
  /** The characters it uses up: covered by a Shift, or singing. */
  uses: readonly string[];
  worth: number;
}

interface PlaySet {
  ways: readonly PlayWay[];
  worth: number;
}

function isReady(context: AutomatedActionPlanningContext, cardId: string): boolean {
  const card = getProjectedCard(context, cardId);
  return card?.exerted !== true && card?.drying !== true;
}

function getDefinitionCost(context: AutomatedActionPlanningContext, cardId: string): number {
  return (
    context.getCardDefinition(cardId as CardInstanceId)?.cost ?? getPrintedCost(context, cardId)
  );
}

function sumOf(cardIds: readonly string[], valueOf: (cardId: string) => number): number {
  return cardIds.reduce((total, cardId) => total + valueOf(cardId), 0);
}

/** The new card, less the characters it covers. */
function getShiftWorth(
  context: AutomatedActionPlanningContext,
  cardId: string,
  bases: readonly string[],
): number {
  const gained =
    getDefinitionCost(context, cardId) - sumOf(bases, (id) => getDefinitionCost(context, id));
  if (!bases.every((id) => isReady(context, id))) {
    return gained;
  }
  const extraLore =
    getPrintedLore(context, cardId) - sumOf(bases, (id) => getPrintedLore(context, id));
  return gained + ACTS_NOW_WORTH + LORE_WORTH * Math.max(0, extraLore);
}

function toPlayWay(
  context: AutomatedActionPlanningContext,
  candidate: PlayCardCandidate,
  summary: AutomatedActionCandidateSummary,
): PlayWay {
  const cardId = String(candidate.cardId);
  const { cost } = candidate;
  const way = {
    cardId,
    ink: Math.max(0, getPlayCardNetCost(context, candidate) - (candidate.inkDrops ?? 0)),
    isLine: false,
    summary,
    uses: [],
    worth: getDefinitionCost(context, cardId),
  } satisfies PlayWay;

  if (typeof cost !== "object") {
    return way;
  }
  if (cost.cost === "shift") {
    const uses = [cost.shiftTarget, ...(cost.additionalShiftTargets ?? [])].map(String);
    const discards = cost.discardCards?.length ?? 0;
    const worth = getShiftWorth(context, cardId, uses) - DISCARD_WORTH * discards;
    return { ...way, isLine: true, uses, worth };
  }
  if (cost.cost === "sing" || cost.cost === "singTogether") {
    const uses = (cost.cost === "sing" ? [cost.singer] : cost.singers).map(String);
    const worth = way.worth - LORE_WORTH * sumOf(uses, (id) => getPrintedLore(context, id));
    return { ...way, isLine: true, uses, worth };
  }
  return way;
}

/** The ways to play each card that are worth comparing; of equal ones, the first ranked. */
function groupWaysByCard(
  context: AutomatedActionPlanningContext,
  ways: readonly PlayWay[],
): PlayWay[][] {
  const byCard = new Map<string, PlayWay[]>();
  for (const way of ways) {
    byCard.set(way.cardId, [...(byCard.get(way.cardId) ?? []), way]);
  }
  return [...byCard.values()].map((cardWays) => {
    const lines = cardWays.filter((way) => way.isLine);
    // A Shift onto an exerted or drying character waits while a ready one is there (plan 312).
    const ready = lines.filter((way) => way.uses.every((id) => isReady(context, id)));
    const distinct = new Map<string, PlayWay>();
    for (const way of ready.length > 0 ? ready : lines) {
      const key = `${way.ink}:${way.uses.join()}`;
      if (!distinct.has(key)) {
        distinct.set(key, way);
      }
    }
    return [
      ...cardWays.filter((way) => !way.isLine).slice(0, 1),
      ...[...distinct.values()]
        .sort((left, right) => right.worth - left.worth)
        .slice(0, MAX_WAYS_PER_CARD),
    ];
  });
}

/** The plays worth the most together for this ink, using each card and character once. */
function findBestPlaySet(cards: readonly (readonly PlayWay[])[], ink: number): PlaySet {
  let best: PlaySet = { ways: [], worth: 0 };
  let compared = 0;
  const extend = (from: number, inkLeft: number, set: PlaySet): void => {
    compared += 1;
    if (set.worth > best.worth) {
      best = set;
    }
    for (let index = from; index < cards.length; index += 1) {
      for (const way of cards[index]!) {
        if (compared >= MAX_COMPARED_SETS) {
          return;
        }
        const reused = way.uses.some((id) => set.ways.some((other) => other.uses.includes(id)));
        if (way.ink <= inkLeft && !reused) {
          extend(index + 1, inkLeft - way.ink, {
            ways: [...set.ways, way],
            worth: set.worth + way.worth,
          });
        }
      }
    }
  };
  extend(0, ink, { ways: [], worth: 0 });
  return best;
}

function getPlayWays(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): PlayWay[] {
  return summaries.flatMap((summary) =>
    summary.candidate.family === "playCard" ? [toPlayWay(context, summary.candidate, summary)] : [],
  );
}

/** The best Shift or sung song among the plays this ink buys, when the plain plays are not worth more. */
function findPayingLine(
  context: AutomatedActionPlanningContext,
  ways: readonly PlayWay[],
  ink: number,
): PlayWay | undefined {
  const withLines = findBestPlaySet(groupWaysByCard(context, ways), ink);
  const plainWays = ways.filter((way) => !way.isLine);
  if (withLines.worth < findBestPlaySet(groupWaysByCard(context, plainWays), ink).worth) {
    return undefined;
  }
  return withLines.ways
    .filter((way) => way.isLine)
    .reduce<PlayWay | undefined>(
      (best, way) => (best && best.worth >= way.worth ? best : way),
      undefined,
    );
}

/**
 * Plays a Shift or a sung song before the plain plays when the plays this
 * turn's ink buys are then worth at least as much. Only the order of the plays
 * changes, so no legal line is lost and a turn cannot stall. Reads the actor's
 * own cards only.
 */
export function playPayingLineFirst(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  const ways = getPlayWays(context, summaries);
  // A character that wins the game by questing does not sing.
  if (!ways.some((way) => way.isLine) || canActorReachLoreGoalByQuesting(context)) {
    return [...summaries];
  }
  const ink = getAvailableInkForPlayer(context, context.actorId);
  const line = findPayingLine(context, ways, ink)?.summary;
  if (!line) {
    return [...summaries];
  }

  const firstPlay = summaries.findIndex((summary) => summary.family === "playCard");
  const others = summaries.filter((summary) => summary !== line);
  return [
    ...others.slice(0, firstPlay),
    {
      ...line,
      heuristics: [...line.heuristics, createHeuristic("preferTrue", "payingLine", true)],
    },
    ...others.slice(firstPlay),
  ];
}

/** The cards in hand whose Shift is one ink short and would be the best play with that ink. */
export function findShiftsOneInkShort(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): string[] {
  const player = context.board.players[context.actorId];
  const inPlay = (player?.play ?? []).map((cardId) => String(cardId) as CardInstanceId);
  const extraInk = getAvailableInkForPlayer(context, context.actorId) + 1;
  const short = (player?.hand ?? []).map(String).flatMap((cardId): PlayWay[] => {
    if (getProjectedCard(context, cardId)?.shiftPlayCost !== extraInk) {
      return [];
    }
    const shiftRules = getShiftRules(context.getCardDefinition(cardId as CardInstanceId));
    return shiftRules?.multiShift
      ? []
      : resolveShiftTargetCandidates(shiftRules, inPlay, context.getCardDefinition).map((base) => ({
          cardId,
          ink: extraInk,
          isLine: true,
          uses: [base],
          worth: getShiftWorth(context, cardId, [base]),
        }));
  });
  if (short.length === 0) {
    return [];
  }
  const line = findPayingLine(context, [...short, ...getPlayWays(context, summaries)], extraInk);
  return line && !line.summary ? [line.cardId] : [];
}
