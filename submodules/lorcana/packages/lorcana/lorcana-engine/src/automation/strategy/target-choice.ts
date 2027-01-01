import type { Effect } from "@tcg/lorcana-types";
import type { LorcanaProjectedCard } from "../../types";
import { classifyEffectPolarity } from "../effect-polarity";
import type {
  AutomatedActionCandidate,
  AutomatedActionCandidateSummary,
  AutomatedActionPlanningContext,
  AutomatedActionTargetId,
} from "../types";
import { getProjectedCard, getProjectedCardType } from "./common";
import { getCharacterValue, OTHER_PERMANENT_VALUE } from "./move-value";

/** The share of a card's value an effect is worth when the board does not show how much it does. */
const UNKNOWN_EFFECT_SHARE = 0.3;
/** One point of damage, healing or strength: the same as in the value of a character. */
const STAT_POINT_VALUE = 0.5;
/** Back in hand, or as an ink, the card is not quite lost. */
const RETURN_TO_HAND_SHARE = 0.7;

export type EffectNode = Effect & Record<string, unknown>;
type TargetedCandidate = Extract<
  AutomatedActionCandidate,
  { family: "playCard" | "activateAbility" | "resolveBag" | "resolveEffect" }
>;

const TARGETED_FAMILIES: ReadonlySet<string> = new Set([
  "playCard",
  "activateAbility",
  "resolveBag",
  "resolveEffect",
]);

export function isEffectNode(value: unknown): value is EffectNode {
  return typeof value === "object" && value !== null && "type" in value;
}

function isChosenTarget(target: unknown): boolean {
  return typeof target === "string"
    ? target.startsWith("CHOSEN_")
    : typeof target === "object" &&
        target !== null &&
        (target as { selector?: unknown }).selector === "chosen";
}

/** The first part of an effect that asks for a chosen target: the one the candidate's targets are for. */
export function findTargetedStep(effect: unknown, choiceIndex?: number): EffectNode | undefined {
  if (!isEffectNode(effect)) {
    return undefined;
  }
  if (isChosenTarget(effect.target)) {
    return effect;
  }
  const options = Array.isArray(effect.options) ? effect.options : [];
  const parts = [
    ...(Array.isArray(effect.steps) ? effect.steps : []),
    ...(Array.isArray(effect.effects) ? effect.effects : []),
    effect.effect,
    effect.then,
    effect.ifTrue,
    effect.trueEffect,
    ...(choiceIndex === undefined ? options : [options[choiceIndex]]),
  ];
  for (const part of parts) {
    const step = findTargetedStep(part, choiceIndex);
    if (step) {
      return step;
    }
  }
  return undefined;
}

/** The effect a candidate carries out, for the families that choose targets. */
export function getCandidateEffect(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): Effect | undefined {
  switch (candidate.family) {
    case "playCard": {
      const definition = context.getCardDefinition(candidate.cardId);
      const ability =
        definition?.cardType === "action"
          ? definition.abilities?.find(({ type }) => type === "action")
          : undefined;
      return ability && "effect" in ability ? (ability.effect as Effect) : undefined;
    }
    case "activateAbility": {
      // The index counts the card's activated abilities only.
      const ability = context
        .getCardDefinition(candidate.cardId)
        ?.abilities?.filter(({ type }) => type === "activated")[candidate.abilityIndex];
      return ability && "effect" in ability ? (ability.effect as Effect) : undefined;
    }
    case "resolveBag":
    case "resolveEffect":
      return context.resolveCandidateEffect(candidate);
    default:
      return undefined;
  }
}

/** The character chosen just before, when a waiting effect still needs its second target. */
function getPreviousTargetId(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): string | undefined {
  if (candidate.family !== "resolveEffect") {
    return undefined;
  }
  const payload = context.board.pendingEffects.find(({ id }) => id === candidate.effectId)
    ?.payload as { resolutionInput?: { eventSnapshot?: { chosenCardId?: unknown } } } | undefined;
  const chosen = payload?.resolutionInput?.eventSnapshot?.chosenCardId;
  return typeof chosen === "string" ? chosen : undefined;
}

/** How much an effect does, when the board shows it: a number, or the strength of a character. */
function getAmount(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
  amount: unknown,
): number | undefined {
  if (typeof amount === "number") {
    return amount;
  }
  if (typeof amount !== "object" || amount === null) {
    return undefined;
  }
  const { type, target, upTo } = amount as { type?: string; target?: unknown; upTo?: unknown };
  if (typeof upTo === "number") {
    return upTo;
  }
  if (type !== "strength-of") {
    return undefined;
  }
  const cardId =
    target === "SELF"
      ? context.resolveCandidateSourceCardId(candidate)
      : (target as { ref?: unknown } | undefined)?.ref === "previous-target"
        ? getPreviousTargetId(context, candidate)
        : undefined;
  return cardId ? getProjectedCard(context, String(cardId))?.strength : undefined;
}

function getCardValue(card: LorcanaProjectedCard): number {
  return getProjectedCardType(card) === "character"
    ? getCharacterValue(card)
    : OTHER_PERMANENT_VALUE;
}

/** The damage that banishes a card, from what the board shows. */
export function getLethalDamage(card: LorcanaProjectedCard): number {
  return (
    Math.max(0, (card.willpower ?? 0) - (card.damage ?? 0)) + (card.keywordValues?.Resist ?? 0)
  );
}

/** Whether a step helps or harms the card it is aimed at; undefined when it is neither. */
function getStepEffect(step: EffectNode): "beneficial" | "harmful" | undefined {
  const type = step.type as string;
  if (type === "move-damage") {
    // It asks for two cards: one it helps and one it harms.
    return undefined;
  }
  if (type === "put-into-inkwell") {
    // The player gains an ink, and loses the card that is the target.
    return "harmful";
  }
  if (type === "restriction" && step.restriction === "cant-be-challenged") {
    return "beneficial";
  }
  const { polarity } = classifyEffectPolarity(step);
  return polarity === "beneficial" || polarity === "harmful" ? polarity : undefined;
}

/** How much an effect changes one card, in points, whoever it is good for. */
function getEffectSize(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
  step: EffectNode,
  card: LorcanaProjectedCard,
): number {
  const value = getCardValue(card);
  const unknown = UNKNOWN_EFFECT_SHARE * value;
  switch (step.type as string) {
    case "banish":
    case "shuffle-into-deck":
    case "put-on-bottom":
      return value;
    case "return-to-hand":
    case "put-into-inkwell":
      return RETURN_TO_HAND_SHARE * value;
    case "deal-damage":
    case "put-damage": {
      const amount = getAmount(context, candidate, step.amount);
      if (amount === undefined) {
        return unknown;
      }
      // Resist stops damage that is dealt, not damage that is put.
      const resist = step.type === "deal-damage" ? (card.keywordValues?.Resist ?? 0) : 0;
      const dealt = Math.max(0, amount - resist);
      const isLethal = dealt > 0 && dealt >= (card.willpower ?? 0) - (card.damage ?? 0);
      return isLethal ? value : Math.min(STAT_POINT_VALUE * dealt, value);
    }
    case "remove-damage": {
      const amount = getAmount(context, candidate, step.amount) ?? Number.POSITIVE_INFINITY;
      return STAT_POINT_VALUE * Math.min(amount, card.damage ?? 0);
    }
    case "exert":
      return card.exerted ? 0 : unknown;
    case "ready":
      return card.exerted ? unknown : 0;
    case "modify-stat": {
      const modifier = typeof step.modifier === "number" ? step.modifier : undefined;
      if (step.stat !== "strength" || modifier === undefined) {
        return unknown;
      }
      const change = modifier < 0 ? Math.min(-modifier, Math.max(0, card.strength ?? 0)) : modifier;
      // More strength does less for a character that has acted; of equal changes, the better character.
      const share = modifier > 0 && card.exerted ? 0.5 : 1;
      return share * STAT_POINT_VALUE * change + 0.01 * value;
    }
    default:
      return unknown;
  }
}

/**
 * What the candidate's targets are worth to the actor, in points: harm counts
 * for an opponent's card and against the actor's own, help the other way
 * round. Undefined when the targets are not cards in play, or when the effect
 * is neither help nor harm.
 */
export function scoreTargetChoice(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): number | undefined {
  const { choiceIndex, targets } = candidate as TargetedCandidate;
  if (!TARGETED_FAMILIES.has(candidate.family) || !targets || targets.length === 0) {
    return undefined;
  }
  const step = findTargetedStep(getCandidateEffect(context, candidate), choiceIndex);
  const stepEffect = step && getStepEffect(step);
  if (!step || !stepEffect) {
    return undefined;
  }
  let score = 0;
  for (const target of targets) {
    const card = getProjectedCard(context, String(target));
    if (card?.zone !== "play") {
      return undefined;
    }
    const isOwn = (card.controllerId ?? card.ownerId) === context.actorId;
    const size = getEffectSize(context, candidate, step, card);
    score += isOwn === (stepEffect === "beneficial") ? size : -size;
  }
  return score;
}

/** Everything about a candidate but its targets: the same move with another target has the same key. */
function getMoveKey(candidate: AutomatedActionCandidate): string {
  const { targets: _targets, ...move } = candidate as TargetedCandidate & {
    targets?: AutomatedActionTargetId[];
  };
  return JSON.stringify(move);
}

/**
 * Whether the whole effect is harm that may be aimed at an opponent's card, so
 * that it is better not used when only the actor's own cards are left. A longer
 * effect, or one for the actor's cards only, asks for its target as a price:
 * "banish one of your characters to ...".
 */
function isHarmForOpponent(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): boolean {
  const effect = getCandidateEffect(context, candidate) as EffectNode | undefined;
  const step = (effect?.type as string) === "optional" ? effect?.effect : effect;
  if (!isEffectNode(step) || !isChosenTarget(step.target)) {
    return false;
  }
  const { target } = step;
  return typeof target === "string"
    ? !target.endsWith("_OF_YOURS")
    : (target as { owner?: unknown }).owner !== "you";
}

/** The prompt a "you may" answer is for. */
function getOptionalQuestion(candidate: AutomatedActionCandidate): string | undefined {
  return candidate.family === "resolveBag"
    ? candidate.bagId
    : candidate.family === "resolveEffect"
      ? candidate.effectId
      : undefined;
}

/**
 * Of the same move with other targets, the target worth the most goes first.
 * The moves keep their places in the order; only the targets change places.
 * Harm that could only hit the actor's own cards is not used: such a play is
 * left out when the actor may end the turn instead, and a "you may" is
 * declined (plan 419).
 */
export function chooseBestTargets(
  context: AutomatedActionPlanningContext,
  summaries: readonly AutomatedActionCandidateSummary[],
): AutomatedActionCandidateSummary[] {
  const scores = new Map<AutomatedActionCandidateSummary, number>();
  const groups = new Map<string, AutomatedActionCandidateSummary[]>();
  for (const summary of summaries) {
    const score = scoreTargetChoice(context, summary.candidate);
    if (score !== undefined) {
      const key = getMoveKey(summary.candidate);
      scores.set(summary, score);
      groups.set(key, [...(groups.get(key) ?? []), summary]);
    }
  }
  const queues = new Map(
    [...groups].map(([key, group]) => [
      key,
      [...group].sort((left, right) => (scores.get(right) ?? 0) - (scores.get(left) ?? 0)),
    ]),
  );

  const isOnlyHarmToActor = (summary: AutomatedActionCandidateSummary) =>
    (scores.get(summary) ?? 0) < 0 && isHarmForOpponent(context, summary.candidate);

  const aimed = summaries.flatMap((summary) => {
    if (!scores.has(summary)) {
      return [summary];
    }
    const next = queues.get(getMoveKey(summary.candidate))?.shift();
    if (!next) {
      return [];
    }
    const isPlay = next.family === "playCard" || next.family === "activateAbility";
    return isPlay && context.canPassTurn === true && isOnlyHarmToActor(next) ? [] : [next];
  });

  const [first] = aimed;
  if (first && "resolveOptional" in first.candidate && isOnlyHarmToActor(first)) {
    const question = getOptionalQuestion(first.candidate);
    const decline = aimed.find(
      ({ candidate }) =>
        "resolveOptional" in candidate &&
        candidate.resolveOptional === false &&
        getOptionalQuestion(candidate) === question,
    );
    if (decline) {
      return [decline, ...aimed.filter((summary) => summary !== decline)];
    }
  }
  return aimed;
}
