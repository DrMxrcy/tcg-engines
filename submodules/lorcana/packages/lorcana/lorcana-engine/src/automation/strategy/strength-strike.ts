import type { CardInstanceId } from "#core";
import type { LorcanaProjectedCard } from "../../types";
import type { AutomatedActionCandidateSummary, AutomatedActionPlanningContext } from "../types";
import {
  canActorReachLoreGoalByQuesting,
  createHeuristic,
  getAvailableInkForPlayer,
  getPrintedCost,
  getPrintedLore,
  getProjectedCard,
  getProjectedCardType,
} from "./common";
import { getChallengeAnswerCost } from "./challenge-answer";
import { getCharacterValue, LORE_VALUE } from "./move-value";
import {
  getCandidateEffect,
  getLethalDamage,
  isEffectNode,
  type EffectNode,
} from "./target-choice";

// A strike: damage equal to the strength of one of the actor's characters, to a
// chosen character. Ambush! exerts any ready character for it, and Wasabi -
// Called into Battle does it himself when he damages a character in a challenge.

function getStrength(context: AutomatedActionPlanningContext, cardId: string): number {
  return Math.max(0, getProjectedCard(context, cardId)?.strength ?? 0);
}

function isStrengthOf(amount: unknown, isSource: (target: unknown) => boolean): boolean {
  const { type, target } = (amount ?? {}) as { type?: unknown; target?: unknown };
  return type === "strength-of" && isSource(target);
}

/** "{E} one of your characters to deal damage equal to their {S} to chosen character." */
function isExertToStrike(effect: unknown): boolean {
  if (!isEffectNode(effect) || !Array.isArray(effect.steps)) {
    return false;
  }
  const [cost, then] = effect.steps as EffectNode[];
  const strike = isEffectNode(then?.then) ? then.then : then;
  return (
    (cost?.type as string) === "exert" &&
    (strike?.type as string) === "deal-damage" &&
    isStrengthOf(
      strike?.amount,
      (target) => (target as { ref?: unknown } | undefined)?.ref === "previous-target",
    )
  );
}

/** "Whenever this character deals damage in a challenge, deal damage equal to this character's {S} ..." */
function strikesInChallenge(context: AutomatedActionPlanningContext, cardId: string): boolean {
  const abilities = context.getCardDefinition(cardId as CardInstanceId)?.abilities ?? [];
  return abilities.some((ability) => {
    if (ability.type !== "triggered" || !isEffectNode(ability.effect)) {
      return false;
    }
    const { event, on } = ability.trigger as { event?: unknown; on?: unknown };
    return (
      event === "deal-damage" &&
      on === "SELF" &&
      (ability.effect.type as string) === "deal-damage" &&
      isStrengthOf(ability.effect.amount, (target) => target === "SELF")
    );
  });
}

/** The opposing characters the actor may choose. */
function getChoosableOpposingCharacters(
  context: AutomatedActionPlanningContext,
): LorcanaProjectedCard[] {
  return Object.entries(context.board.players)
    .filter(([playerId]) => playerId !== context.actorId)
    .flatMap(([, player]) => player.play)
    .flatMap((cardId) => {
      const card = getProjectedCard(context, String(cardId));
      return card && getProjectedCardType(card) === "character" && !card.keywords?.includes("Ward")
        ? [card]
        : [];
    });
}

/** The most valuable opposing character that this much damage banishes. */
function findBestKill(
  context: AutomatedActionPlanningContext,
  damage: number,
  notCardId?: string,
): { card: LorcanaProjectedCard; value: number } | undefined {
  return getChoosableOpposingCharacters(context)
    .filter((card) => String(card.id) !== notCardId && getLethalDamage(card) <= damage)
    .map((card) => ({ card, value: getCharacterValue(card) }))
    .sort((left, right) => right.value - left.value)[0];
}

/** One move that lets a character strike. */
interface Strike {
  /** The character whose strength is the damage. */
  strikerId: string;
  /** The character it challenges, which the strike itself can't choose. */
  defenderId?: string;
  /** What the opponents' abilities take for the challenge, less the value of a defender it banishes. */
  cost: number;
  summary: AutomatedActionCandidateSummary;
}

function findStrikes(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): Strike[] {
  return summaries.flatMap((summary): Strike[] => {
    const { candidate } = summary;
    if (candidate.family === "playCard") {
      const [strikerId] = candidate.targets ?? [];
      return strikerId && isExertToStrike(getCandidateEffect(context, candidate))
        ? [{ strikerId: String(strikerId), cost: 0, summary }]
        : [];
    }
    if (candidate.family !== "challenge") {
      return [];
    }
    const { attackerId, defenderId, preview } = candidate;
    const defender = getProjectedCard(context, String(defenderId));
    // A strike is not worth the striker itself.
    if (
      !defender ||
      getProjectedCardType(defender) !== "character" ||
      preview?.attackerWouldBeBanished !== false ||
      (preview.attackerDamageDealt ?? 0) <= 0 ||
      !strikesInChallenge(context, String(attackerId))
    ) {
      return [];
    }
    const removed = preview.defenderWouldBeBanished ? getCharacterValue(defender) : 0;
    const cost = Math.max(0, getChallengeAnswerCost(context, candidate) - removed);
    return cost < Number.POSITIVE_INFINITY
      ? [{ strikerId: String(attackerId), defenderId: String(defenderId), cost, summary }]
      : [];
  });
}

function getKillValue(
  context: AutomatedActionPlanningContext,
  strike: Strike,
  extraStrength = 0,
): number {
  const strength = getStrength(context, strike.strikerId) + extraStrength;
  const kill = findBestKill(context, strength, strike.defenderId)?.value ?? 0;
  return Math.max(0, kill - strike.cost);
}

function toFront(
  summaries: readonly AutomatedActionCandidateSummary[],
  first: AutomatedActionCandidateSummary,
  reason: string,
): AutomatedActionCandidateSummary[] {
  return [
    { ...first, heuristics: [...first.heuristics, createHeuristic("preferTrue", reason, true)] },
    ...summaries.filter((summary) => summary !== first),
  ];
}

/** Whether an opposing character that stays could banish this one once it is exerted. */
function isExposedAfterKill(
  context: AutomatedActionPlanningContext,
  cardId: string,
  killedId: string,
): boolean {
  const card = getProjectedCard(context, cardId);
  const remaining = (card?.willpower ?? 0) - (card?.damage ?? 0);
  return Object.entries(context.board.players).some(
    ([playerId, player]) =>
      playerId !== context.actorId &&
      player.play.some(
        (id) =>
          String(id) !== killedId &&
          getProjectedCardType(getProjectedCard(context, String(id))) === "character" &&
          getStrength(context, String(id)) >= remaining,
      ),
  );
}

/** The Support quest that lets a strike banish a better character than any strike does now. */
function findSupportQuest(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
  strikes: readonly Strike[],
): AutomatedActionCandidateSummary | undefined {
  const withoutSupport = Math.max(0, ...strikes.map((strike) => getKillValue(context, strike)));
  let best: { summary: AutomatedActionCandidateSummary; worth: number } | undefined;
  for (const summary of summaries) {
    const { candidate } = summary;
    if (candidate.family !== "quest") {
      continue;
    }
    const questerId = String(candidate.cardId);
    const quester = getProjectedCard(context, questerId);
    const support = getStrength(context, questerId);
    if (!quester?.keywords?.includes("Support") || support === 0) {
      continue;
    }
    for (const strike of strikes) {
      if (strike.strikerId === questerId) {
        continue;
      }
      const strength = getStrength(context, strike.strikerId) + support;
      const kill = findBestKill(context, strength, strike.defenderId);
      const value = (kill?.value ?? 0) - strike.cost;
      if (!kill || value <= withoutSupport) {
        continue;
      }
      const loss = isExposedAfterKill(context, questerId, String(kill.card.id))
        ? getCharacterValue(quester)
        : 0;
      // The kill alone pays for the risk; the lore only chooses between two such quests.
      const gain = value - withoutSupport - loss;
      const worth = gain + LORE_VALUE * getPrintedLore(context, questerId);
      if (gain > 0 && worth > (best?.worth ?? 0)) {
        best = { summary, worth };
      }
    }
  }
  return best?.summary;
}

/** Whether the actor can still strike with this character: with a card in hand, or in a challenge. */
function canStrikeLater(context: AutomatedActionPlanningContext, strikerId: string): boolean {
  const striker = getProjectedCard(context, strikerId);
  if (striker?.exerted === true) {
    return false;
  }
  if (striker?.drying !== true && strikesInChallenge(context, strikerId)) {
    return getChoosableOpposingCharacters(context).some(({ exerted }) => exerted === true);
  }
  const ink = getAvailableInkForPlayer(context, context.actorId);
  return (context.board.players[context.actorId]?.hand ?? []).some((cardId) => {
    const ability = context
      .getCardDefinition(String(cardId) as CardInstanceId)
      ?.abilities?.find(({ type }) => type === "action");
    return (
      ability !== undefined &&
      "effect" in ability &&
      isExertToStrike(ability.effect) &&
      getPrintedCost(context, String(cardId)) <= ink
    );
  });
}

/** Of the characters Support may choose, the one whose strike it makes better, first. */
function aimSupportAtStriker(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] | undefined {
  let best: { gain: number; summary: AutomatedActionCandidateSummary } | undefined;
  for (const summary of summaries) {
    const { candidate } = summary;
    const effect = context.resolveCandidateEffect(candidate) as EffectNode | undefined;
    const step = (effect?.type as string) === "optional" ? effect?.effect : effect;
    const sourceId = context.resolveCandidateSourceCardId(candidate);
    const [targetId] = ("targets" in candidate && candidate.targets) || [];
    if (!isEffectNode(step) || (step.type as string) !== "support" || !sourceId || !targetId) {
      continue;
    }
    const target = String(targetId);
    const card = getProjectedCard(context, target);
    if (
      (card?.controllerId ?? card?.ownerId) !== context.actorId ||
      !canStrikeLater(context, target)
    ) {
      continue;
    }
    const strength = getStrength(context, target);
    const now = findBestKill(context, strength)?.value ?? 0;
    const supported =
      findBestKill(context, strength + getStrength(context, String(sourceId)))?.value ?? 0;
    const gain = supported - now;
    if (gain > 0 && gain > (best?.gain ?? 0)) {
      best = { gain, summary };
    }
  }
  return best && toFront(summaries, best.summary, "supportsStriker");
}

/**
 * Damage equal to a character's strength, used well (plan 251):
 * - quest with Support first when the extra strength banishes a better
 *   character than any strike does without it, and the Support character is not
 *   a worse loss;
 * - give the Support to the character that strikes;
 * - strike at once when strength above the printed one makes the kill, and
 *   exert the character whose strength banishes the best target.
 */
export function strikeWithStrength(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  const isPrompt = summaries.some(
    ({ family }) => family === "resolveBag" || family === "resolveEffect",
  );
  if (isPrompt) {
    return aimSupportAtStriker(context, summaries) ?? [...summaries];
  }
  const strikes = findStrikes(context, summaries);
  if (strikes.length === 0 || canActorReachLoreGoalByQuesting(context)) {
    return [...summaries];
  }

  const quest = findSupportQuest(context, summaries, strikes);
  if (quest) {
    return toFront(summaries, quest, "supportBeforeStrike");
  }

  const ranked = strikes
    .map((strike) => ({ strike, value: getKillValue(context, strike) }))
    .filter(({ value }) => value > 0)
    .sort((left, right) => right.value - left.value);
  const [best] = ranked;
  if (!best) {
    return [...summaries];
  }
  const printed =
    (
      context.getCardDefinition(best.strike.strikerId as CardInstanceId) as
        | { strength?: number }
        | undefined
    )?.strength ?? 0;
  const extra = printed - getStrength(context, best.strike.strikerId);
  if (extra < 0 && getKillValue(context, best.strike, extra) < best.value) {
    return toFront(summaries, best.strike.summary, "strikeWithExtraStrength");
  }

  // The same card with another striker: the best striker takes the place of the first one.
  const { candidate } = best.strike.summary;
  if (candidate.family !== "playCard") {
    return [...summaries];
  }
  const place = summaries.findIndex(
    (summary) =>
      summary.candidate.family === "playCard" &&
      summary.candidate.cardId === candidate.cardId &&
      JSON.stringify(summary.candidate.cost) === JSON.stringify(candidate.cost),
  );
  const others = summaries.filter((summary) => summary !== best.strike.summary);
  return [...others.slice(0, place), best.strike.summary, ...others.slice(place)];
}
