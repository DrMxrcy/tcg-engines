import type { CardInstanceId } from "#core";
import type {
  AutomatedActionCandidate,
  AutomatedActionCandidateSummary,
  AutomatedActionPlanningContext,
} from "../types";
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

type ChallengeCandidate = Extract<AutomatedActionCandidate, { family: "challenge" }>;

interface AbilityNode {
  [key: string]: unknown;
  type?: string;
}

const isNode = (value: unknown): value is AbilityNode =>
  typeof value === "object" && value !== null;

/** Every object inside an ability, itself included: the steps, the options and what it grants. */
function getNodes(value: unknown): AbilityNode[] {
  return isNode(value) ? [value, ...Object.values(value).flatMap(getNodes)] : [];
}

/** Whether a triggered ability in play sees this challenge. What is not clear counts as a yes. */
function seesChallenge(
  context: AutomatedActionPlanningContext,
  trigger: AbilityNode,
  sourceId: string,
  defenderId: string,
): boolean {
  const { event, on } = trigger;
  if (event === "challenge") {
    return on === "OPPONENT_CHARACTERS" || on === "OPPOSING_CHARACTERS" || on === "ANY_CHARACTER";
  }
  if (event !== "challenged" && event !== "challenged-and-banished") {
    return false;
  }
  if (on === "SELF") {
    return sourceId === defenderId;
  }
  const defender = getProjectedCard(context, defenderId);
  if (on === "CHARACTERS_HERE") {
    return String(defender?.atLocationId ?? "") === sourceId;
  }
  if (!isNode(on)) {
    return true;
  }
  const inks: readonly string[] =
    context.getCardDefinition(defenderId as CardInstanceId)?.inkType ?? [];
  return (
    !(on.excludeSelf === true && sourceId === defenderId) &&
    (typeof on.cardType !== "string" || on.cardType === getProjectedCardType(defender)) &&
    !getNodes(on.filters).some(
      ({ inkType, type }) => type === "ink-type" && !inks.includes(String(inkType)),
    )
  );
}

/** Whether damage of an effect may go to the attacker. */
function mayHitAttacker(target: unknown): boolean {
  if (!isNode(target)) {
    return typeof target === "string" && /^(CHOSEN|ALL)_(OPPOSING_)?CHARACTERS?$/.test(target);
  }
  return (
    target.ref === "attacker" ||
    target.ref === "trigger-subject" ||
    ((target.selector === "chosen" || target.selector === "all") && target.owner !== "you")
  );
}

/**
 * Whether a card of the opponent answers the challenge in a way the preview of
 * the damage does not tell: it banishes the attacker, returns it to hand, or
 * finishes it with a little more damage, or the defender goes back to hand and
 * is not banished.
 */
export function isChallengeAnswered(
  context: AutomatedActionPlanningContext,
  { attackerId, defenderId, preview }: ChallengeCandidate,
): boolean {
  const defender = getProjectedCard(context, String(defenderId));
  const attacker = getProjectedCard(context, String(attackerId));
  const willpowerLeft =
    (attacker?.willpower ?? 0) - (attacker?.damage ?? 0) - (preview?.defenderDamageDealt ?? 0);
  const controllerId = String(defender?.controllerId ?? defender?.ownerId ?? "");

  return (context.board.players[controllerId]?.play ?? []).some((cardId) => {
    const sourceId = String(cardId);
    const abilities = context.getCardDefinition(sourceId as CardInstanceId)?.abilities ?? [];
    return getNodes(abilities).some((ability) => {
      const { condition, effect, trigger, type } = ability;
      if (
        type !== "triggered" ||
        !isNode(trigger) ||
        !seesChallenge(context, trigger, sourceId, String(defenderId)) ||
        (isNode(condition) &&
          condition.type === "is-exerted" &&
          getProjectedCard(context, sourceId)?.exerted !== true)
      ) {
        return false;
      }
      return getNodes(effect).some(({ amount, target, type: kind }) => {
        switch (kind) {
          case "banish":
            return isNode(target) && target.ref === "attacker";
          case "deal-damage":
          case "put-damage":
            return mayHitAttacker(target) && typeof amount === "number" && amount >= willpowerLeft;
          case "return-to-hand":
            // A banished defender that returns to hand has still left play.
            return target === "SELF" || (isNode(target) && target.ref === "self")
              ? trigger.event === "challenged"
              : true;
          default:
            return false;
        }
      });
    });
  });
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
      isChallengeAnswered(context, candidate)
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
