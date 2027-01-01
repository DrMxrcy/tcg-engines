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
    case "activateAbility":
      return context.getActivatedAbilityEffect?.(candidate.cardId, candidate.abilityIndex);
    case "resolveBag":
    case "resolveEffect":
      return context.resolveCandidateEffect(candidate);
    default:
      return undefined;
  }
}

/** What a waiting effect remembers of its earlier parts. */
function getResolutionSnapshot(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): { chosenCardId?: string; previouslyTargetedCardIds?: readonly string[] } | undefined {
  if (candidate.family !== "resolveEffect") {
    return undefined;
  }
  const payload = context.board.pendingEffects.find(({ id }) => id === candidate.effectId)
    ?.payload as
    | {
        resolutionInput?: {
          eventSnapshot?: { chosenCardId?: string; previouslyTargetedCardIds?: readonly string[] };
        };
      }
    | undefined;
  return payload?.resolutionInput?.eventSnapshot;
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
        ? getResolutionSnapshot(context, candidate)?.chosenCardId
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

/** The parts of an effect that do something, without the sequence, "you may" or condition around them. */
function getEffectParts(effect: unknown): EffectNode[] {
  if (!isEffectNode(effect)) {
    return [];
  }
  const nested = [
    ...(Array.isArray(effect.steps) ? effect.steps : []),
    ...(Array.isArray(effect.effects) ? effect.effects : []),
    ...(Array.isArray(effect.options) ? effect.options : []),
    effect.effect,
    effect.then,
    effect.else,
    effect.ifTrue,
    effect.ifFalse,
    effect.trueEffect,
    effect.falseEffect,
  ].filter(isEffectNode);
  return nested.length > 0 ? nested.flatMap(getEffectParts) : [effect];
}

function isForOwnCardsOnly({ target }: EffectNode): boolean {
  return typeof target === "string"
    ? target.endsWith("_OF_YOURS")
    : (target as { owner?: unknown } | undefined)?.owner === "you";
}

/**
 * The parts that harm a chosen card of any player, when the effect does nothing
 * else but ask its price: "{E} one of your characters to deal damage ...",
 * "discard a card to deal 2 damage ...". Empty when there is anything to gain
 * without an opponent's card to aim at.
 */
function getHarmParts(effect: unknown): EffectNode[] {
  const parts = getEffectParts(effect);
  const onlyHarm = parts.every(
    (part) =>
      getStepEffect(part) === "harmful" &&
      (isChosenTarget(part.target) || part.target === undefined || part.target === "CONTROLLER"),
  );
  return onlyHarm
    ? parts.filter((part) => isChosenTarget(part.target) && !isForOwnCardsOnly(part))
    : [];
}

/** Whether an opponent has a card in play that a part may be aimed at, as far as its type shows. */
function canHitOpponent(
  context: AutomatedActionPlanningContext,
  part: EffectNode,
  alreadyChosen: readonly string[],
): boolean {
  const target = part.target as string | { cardTypes?: unknown; requireDifferentTargets?: unknown };
  const isAllowedType = (type: string | undefined) =>
    typeof target === "string"
      ? !/CHARACTER|ITEM|LOCATION/.test(target) || target.includes(String(type).toUpperCase())
      : !Array.isArray(target.cardTypes) || target.cardTypes.includes(type);
  const excluded =
    typeof target === "object" && target.requireDifferentTargets === true ? alreadyChosen : [];
  return Object.entries(context.board.players).some(
    ([playerId, player]) =>
      playerId !== context.actorId &&
      player.play.some((cardId) => {
        const card = getProjectedCard(context, String(cardId));
        return (
          card !== undefined &&
          !card.keywords?.includes("Ward") &&
          !excluded.includes(String(cardId)) &&
          isAllowedType(getProjectedCardType(card))
        );
      }),
  );
}

/** Whether the move could only harm the actor's own cards. `score` is that of its best target. */
function onlyHurtsActor(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
  score: number | undefined,
): boolean {
  const effect = getCandidateEffect(context, candidate);
  const harm = getHarmParts(effect);
  if (harm.length === 0) {
    return false;
  }
  const step = findTargetedStep(effect, (candidate as TargetedCandidate).choiceIndex);
  if (score !== undefined && step && !isForOwnCardsOnly(step)) {
    return score < 0;
  }
  const alreadyChosen = getResolutionSnapshot(context, candidate)?.previouslyTargetedCardIds ?? [];
  return !harm.some((part) => canHitOpponent(context, part, alreadyChosen));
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

  const isWasted = (summary: AutomatedActionCandidateSummary) =>
    onlyHurtsActor(context, summary.candidate, scores.get(summary));

  const aimed = summaries.flatMap((summary) => {
    const next = scores.has(summary) ? queues.get(getMoveKey(summary.candidate))?.shift() : summary;
    if (!next) {
      return [];
    }
    const isPlay = next.family === "playCard" || next.family === "activateAbility";
    return isPlay && context.canPassTurn === true && isWasted(next) ? [] : [next];
  });

  const [first] = aimed;
  if (
    first &&
    "resolveOptional" in first.candidate &&
    first.candidate.resolveOptional &&
    isWasted(first)
  ) {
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
