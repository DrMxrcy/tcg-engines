import type { CardInstanceId } from "#core";
import {
  getShiftRules,
  resolveShiftTargetCandidates,
} from "../../runtime-moves/rules/play-card-rules";
import type { AutomatedActionCandidateSummary, AutomatedActionPlanningContext } from "../types";
import { createHeuristic } from "./common";

/**
 * The cards in the actor's hand that a live Shift pair cannot lose: the last
 * copy of a Shift card whose base is in hand or in play, and the only base (in
 * hand or in play) of a Shift card in hand.
 */
export function findShiftLineCardIds(context: AutomatedActionPlanningContext): Set<string> {
  const player = context.board.players[context.actorId];
  const hand = (player?.hand ?? []).map((cardId) => String(cardId) as CardInstanceId);
  const inPlay = (player?.play ?? []).map((cardId) => String(cardId) as CardInstanceId);
  const definitionOf = (cardId: CardInstanceId) => context.getCardDefinition(cardId);
  const lineCardIds = new Set<string>();

  for (const cardId of hand) {
    const definition = definitionOf(cardId);
    const shiftRules = getShiftRules(definition);
    if (!definition || !shiftRules) {
      continue;
    }

    const bases = resolveShiftTargetCandidates(
      shiftRules,
      [...hand, ...inPlay].filter((otherId) => definitionOf(otherId)?.id !== definition.id),
      definitionOf,
    );
    if (bases.length === 0) {
      continue;
    }

    const copies = hand.filter((otherId) => definitionOf(otherId)?.id === definition.id);
    if (copies.length === 1) {
      lineCardIds.add(cardId);
    }
    if (bases.length === 1 && hand.includes(bases[0]!)) {
      lineCardIds.add(bases[0]!);
    }
  }

  return lineCardIds;
}

/**
 * Among the ink candidates, prefer the ones that keep every live Shift pair.
 * Only which card is inked changes: each place an ink candidate holds in the
 * order stays an ink candidate's, so inking is neither skipped nor rushed.
 */
export function preferInkThatKeepsShiftLines(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  const inkSummaries = summaries.filter(
    (summary) => summary.candidate.family === "putCardIntoInkwell",
  );
  if (inkSummaries.length < 2) {
    return [...summaries];
  }

  const lineCardIds = findShiftLineCardIds(context);
  const breaksLine = (summary: AutomatedActionCandidateSummary) =>
    summary.candidate.family === "putCardIntoInkwell" && lineCardIds.has(summary.candidate.cardId);
  const breaking = inkSummaries.filter(breaksLine);
  if (breaking.length === 0 || breaking.length === inkSummaries.length) {
    return [...summaries];
  }

  const ordered = [...inkSummaries.filter((summary) => !breaksLine(summary)), ...breaking].map(
    (summary) => ({
      ...summary,
      heuristics: [
        ...summary.heuristics,
        createHeuristic("preferTrue", "inkKeepsShiftLine", !breaksLine(summary)),
      ],
    }),
  );
  let next = 0;
  return summaries.map((summary) =>
    summary.candidate.family === "putCardIntoInkwell" ? ordered[next++]! : summary,
  );
}
