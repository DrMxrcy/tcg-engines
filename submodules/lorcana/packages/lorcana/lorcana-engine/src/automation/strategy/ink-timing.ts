import type {
  AutomatedActionCandidateSummary,
  AutomatedActionFamily,
  AutomatedActionPlanningContext,
} from "../types";
import {
  canActorReachLoreGoalByQuesting,
  createHeuristic,
  getAvailableInkForPlayer,
  getPrintedCost,
} from "./common";
import { findShiftsOneInkShort, playPayingLineFirst } from "./cost-lines";
import { takeFreeChallengeFirst } from "./free-challenge";
import { strikeWithStrength } from "./strength-strike";
import { chooseBestTargets } from "./target-choice";

const MANDATORY_FAMILIES: ReadonlySet<AutomatedActionFamily> = new Set([
  "chooseWhoGoesFirst",
  "alterHand",
  "resolveBag",
  "resolveEffect",
]);

/**
 * Ink first when one more ink pays for a dearer card than any the actor can
 * play now: a card in hand that costs exactly one more than the ready ink, or
 * the best Shift when that is one ink short. The card to ink is the strategy's
 * own first choice, except that the last card the extra ink is for is never the
 * one spent. Otherwise the order stays as it is, because inking first without
 * such a card lost clearly (plan 401).
 */
export function inkFirstForDearerCard(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  const extraInk = getAvailableInkForPlayer(context, context.actorId) + 1;
  const hand = (context.board.players[context.actorId]?.hand ?? []).map(String);
  const wanted = [
    ...new Set([
      ...hand.filter((cardId) => getPrintedCost(context, cardId) === extraInk),
      ...findShiftsOneInkShort(context, summaries),
    ]),
  ];
  // A mulligan or a prompt the game waits on is answered first.
  const mustAnswer = summaries.some(({ family }) => MANDATORY_FAMILIES.has(family));
  if (wanted.length === 0 || mustAnswer || canActorReachLoreGoalByQuesting(context)) {
    return [...summaries];
  }

  const ink = summaries.find(
    ({ candidate }) =>
      candidate.family === "putCardIntoInkwell" &&
      (wanted.length > 1 || !wanted.includes(candidate.cardId)),
  );
  if (!ink) {
    return [...summaries];
  }

  return [
    {
      ...ink,
      heuristics: [...ink.heuristics, createHeuristic("preferTrue", "inkForDearerCard", true)],
    },
    ...summaries.filter((summary) => summary !== ink),
  ];
}

/** What every lore-race strategy does last: aim each move at the best target, and spend this turn's ink on the plays worth the most. */
export function orderTurnPlays(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  return inkFirstForDearerCard(
    context,
    playPayingLineFirst(
      context,
      strikeWithStrength(
        context,
        takeFreeChallengeFirst(context, chooseBestTargets(context, summaries)),
      ),
    ),
  );
}
