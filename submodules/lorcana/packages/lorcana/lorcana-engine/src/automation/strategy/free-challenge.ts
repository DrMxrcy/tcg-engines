import type { CardInstanceId } from "#core";
import type { AutomatedActionCandidateSummary, AutomatedActionPlanningContext } from "../types";
import {
  canActorReachLoreGoalByQuesting,
  createHeuristic,
  getPrintedLore,
  getProjectedCard,
  getProjectedCardType,
} from "./common";
import { getCharacterValue, OTHER_PERMANENT_VALUE } from "./move-value";

/**
 * What one lore is worth here, in points. Below the usual 3, because the
 * character keeps questing on later turns and the banished one never does.
 * Measured on generated decks with 800 games for each style: 1 did as well as
 * taking every free challenge, 2 and 3 did worse (plan 404).
 */
const LORE_GIVEN_UP_VALUE = 1;

/** Whether an effect, or one it grants, banishes the attacker. */
function banishesAttacker(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { target, type } = value as { target?: { ref?: unknown }; type?: unknown };
  return (
    (type === "banish" && target?.ref === "attacker") || Object.values(value).some(banishesAttacker)
  );
}

/**
 * Whether an ability in play would banish the attacker, which the preview of
 * the damage does not tell: the defender's own ("when this character is
 * challenged and banished, banish the challenging character"), or one that
 * another card of its player gives it.
 */
export function losesAttackerToAbility(
  context: AutomatedActionPlanningContext,
  defenderId: string,
): boolean {
  const defender = getProjectedCard(context, defenderId);
  const controllerId = String(defender?.controllerId ?? defender?.ownerId ?? "");
  return (context.board.players[controllerId]?.play ?? []).some((cardId) =>
    (context.getCardDefinition(String(cardId) as CardInstanceId)?.abilities ?? []).some(
      (ability) => {
        const isOwnTrigger =
          ability.type === "triggered" && (ability.trigger as { on?: unknown }).on === "SELF";
        return (String(cardId) === defenderId || !isOwnTrigger) && banishesAttacker(ability);
      },
    ),
  );
}

/**
 * Before a quest, a challenge that costs nothing: it banishes the defender and
 * the attacker survives. Of those, the one whose defender is worth the most
 * after the lore the attacker would have quested for. When no defender is worth
 * that lore, or when questing wins the game, the quest stays first (plan 404).
 */
export function takeFreeChallengeFirst(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  if (summaries[0]?.family !== "quest" || canActorReachLoreGoalByQuesting(context)) {
    return [...summaries];
  }
  const questers = new Set(
    summaries.flatMap(({ candidate }) =>
      candidate.family === "quest" ? [String(candidate.cardId)] : [],
    ),
  );
  let best: { gain: number; summary: AutomatedActionCandidateSummary } | undefined;
  for (const summary of summaries) {
    const { candidate } = summary;
    if (
      candidate.family !== "challenge" ||
      candidate.preview?.defenderWouldBeBanished !== true ||
      candidate.preview.attackerWouldBeBanished ||
      losesAttackerToAbility(context, String(candidate.defenderId))
    ) {
      continue;
    }
    const defender = getProjectedCard(context, String(candidate.defenderId));
    const attackerId = String(candidate.attackerId);
    const removed =
      defender && getProjectedCardType(defender) === "character"
        ? getCharacterValue(defender)
        : OTHER_PERMANENT_VALUE;
    const lore = questers.has(attackerId) ? getPrintedLore(context, attackerId) : 0;
    const gain = removed - LORE_GIVEN_UP_VALUE * lore;
    if (gain > (best?.gain ?? 0)) {
      best = { gain, summary };
    }
  }
  if (!best) {
    return [...summaries];
  }
  const { gain, summary: first } = best;
  return [
    { ...first, heuristics: [...first.heuristics, createHeuristic("desc", "freeChallenge", gain)] },
    ...summaries.filter((summary) => summary !== first),
  ];
}
