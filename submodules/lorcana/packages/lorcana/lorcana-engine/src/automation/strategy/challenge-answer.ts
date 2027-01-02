import type { CardInstanceId } from "#core";
import type { LorcanaProjectedCard } from "../../types";
import type { AutomatedActionCandidate, AutomatedActionPlanningContext } from "../types";
import { getPlayerLore, getProjectedCard, getProjectedCardType } from "./common";
import { CARD_IN_HAND_VALUE, getCharacterValue, LORE_VALUE } from "./move-value";

/** A card the actor has to discard, in points. More than a card drawn, because the hand is already paid for. */
const DISCARDED_CARD_VALUE = 2;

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

const getControllerId = (card: LorcanaProjectedCard | undefined): string =>
  String(card?.controllerId ?? card?.ownerId ?? "");

const getWillpowerLeft = (card: LorcanaProjectedCard | undefined): number =>
  (card?.willpower ?? 0) - (card?.damage ?? 0);

/** Whether the defender is one of the cards the trigger watches. What is not clear counts as a yes. */
function watchesDefender(
  context: AutomatedActionPlanningContext,
  on: unknown,
  sourceId: string,
  defenderId: string,
): boolean {
  const defender = getProjectedCard(context, defenderId);
  const isOwn = getControllerId(getProjectedCard(context, sourceId)) === getControllerId(defender);
  const cardType = getProjectedCardType(defender);
  if (!isNode(on)) {
    switch (on) {
      case "SELF":
        return sourceId === defenderId;
      case "CHARACTERS_HERE":
        return String(defender?.atLocationId ?? "") === sourceId;
      case "YOUR_CHARACTERS":
        return isOwn && cardType === "character";
      case "YOUR_OTHER_CHARACTERS":
        return isOwn && cardType === "character" && sourceId !== defenderId;
      case "YOUR_LOCATIONS":
        return isOwn && cardType === "location";
      case "YOUR_ITEMS":
        return false;
      default:
        return true;
    }
  }
  const definition = context.getCardDefinition(defenderId as CardInstanceId);
  const inks: readonly string[] = definition?.inkType ?? [];
  const classifications: readonly string[] =
    (definition && "classifications" in definition ? definition.classifications : undefined) ?? [];
  const isOfClass = (value: unknown) =>
    typeof value !== "string" || classifications.some((name) => name === value);
  return (
    !(on.excludeSelf === true && sourceId === defenderId) &&
    !(on.controller === "you" && !isOwn) &&
    !(on.controller === "opponent" && isOwn) &&
    (typeof on.cardType !== "string" || on.cardType === cardType) &&
    (typeof on.name !== "string" || on.name === definition?.name) &&
    isOfClass(on.classification) &&
    getNodes(on.filters).every(
      ({ classification, inkType, type }) =>
        !(type === "ink-type" && !inks.includes(String(inkType))) &&
        !(type === "has-classification" && !isOfClass(classification)),
    )
  );
}

/** Whether a triggered ability in play goes off in this challenge. */
function seesChallenge(
  context: AutomatedActionPlanningContext,
  { event, on, restrictions }: AbilityNode,
  sourceId: string,
  { defenderId, preview }: ChallengeCandidate,
): boolean {
  if (
    getNodes(restrictions).some(({ type, whose }) => type === "during-turn" && whose === "your")
  ) {
    return false;
  }
  switch (event) {
    case "challenge":
      return on === "OPPONENT_CHARACTERS" || on === "OPPOSING_CHARACTERS" || on === "ANY_CHARACTER";
    case "challenged":
      break;
    case "damage":
      if ((preview?.attackerDamageDealt ?? 0) <= 0) return false;
      break;
    case "banish":
    case "challenged-and-banished":
    case "leave-play":
      if (preview?.defenderWouldBeBanished !== true) return false;
      break;
    default:
      return false;
  }
  return watchesDefender(context, on, sourceId, String(defenderId));
}

/** Whether the source is as the ability asks: exerted, at a location, or with a card under it. Other conditions count as met. */
function isSourceCondition(source: LorcanaProjectedCard | undefined, condition: unknown): boolean {
  if (!isNode(condition)) {
    return true;
  }
  const { query, type } = condition;
  const asksExerted =
    type === "is-exerted" ||
    (isNode(query) &&
      query.reference === "source" &&
      getNodes(query.filters).some((filter) => filter.type === "exerted"));
  return (
    !(asksExerted && source?.exerted !== true) &&
    !(type === "at-location" && !source?.atLocationId) &&
    !(type === "has-card-under" && !source?.cardsUnder?.length)
  );
}

/** Which characters of the actor an effect of the opponent can hit, or nothing when it hits none. */
function getHitTest(
  target: unknown,
  event: unknown,
  attackerId: string,
  source: LorcanaProjectedCard | undefined,
): ((card: LorcanaProjectedCard) => boolean) | undefined {
  // Ward stops the choice of an opponent, not an effect on all characters.
  const canBeChosen = (card: LorcanaProjectedCard) => !card.keywords?.includes("Ward");
  if (!isNode(target)) {
    const scope =
      typeof target === "string" && /^(CHOSEN|ALL)_(?:OPPOSING_)?CHARACTERS?$/.exec(target)?.[1];
    return scope ? (scope === "ALL" ? () => true : canBeChosen) : undefined;
  }
  const { cardTypes, filter, owner, ref, reference, selector, zones } = target;
  if (ref === "attacker" || (ref === "trigger-subject" && event === "challenge")) {
    return (card) => String(card.id) === attackerId;
  }
  if (
    (selector !== "chosen" && selector !== "all") ||
    reference !== undefined ||
    owner === "you" ||
    (Array.isArray(cardTypes) && !cardTypes.includes("character")) ||
    (Array.isArray(zones) && !zones.includes("play"))
  ) {
    return undefined;
  }
  const isWeakerOnly = getNodes(filter).some(
    ({ comparison, type, value }) =>
      type === "strength-comparison" && comparison === "less-or-equal" && value === "source",
  );
  return (card) =>
    (selector === "all" || canBeChosen(card)) &&
    !(isWeakerOnly && (card.strength ?? 0) > (source?.strength ?? 0));
}

/**
 * What the opponents' abilities take from the actor for this challenge, in
 * points, beyond the damage in the preview. Infinite when a character is lost
 * or the defender gets away: it is banished, returned to hand or finished with
 * more damage, or the defender goes back to hand or survives because the
 * attacker loses strength.
 */
export function getChallengeAnswerCost(
  context: AutomatedActionPlanningContext,
  challenge: ChallengeCandidate,
): number {
  const { attackerId, defenderId, preview } = challenge;
  const { players } = context.board;
  const own = players[context.actorId];
  const ownCharacters = (own?.play ?? []).flatMap((cardId) => {
    const card = getProjectedCard(context, String(cardId));
    return card && getProjectedCardType(card) === "character" ? [card] : [];
  });
  const attacker = getProjectedCard(context, String(attackerId));
  const dealt = preview?.attackerDamageDealt ?? 0;
  const hits: {
    damage: number;
    isDealt: boolean;
    test: (card: LorcanaProjectedCard) => boolean;
  }[] = [];
  let strengthLost = 0;
  let cardsLost = 0;
  let loreLost = 0;
  let cost = 0;

  for (const [playerId, player] of Object.entries(players)) {
    if (playerId === String(context.actorId)) {
      continue;
    }
    for (const cardId of player.play) {
      const sourceId = String(cardId);
      const source = getProjectedCard(context, sourceId);
      const abilities: readonly unknown[] =
        context.getCardDefinition(sourceId as CardInstanceId)?.abilities ?? [];
      for (const { condition, effect, trigger, type } of abilities
        // An ability that a static one gives is there only while its condition is met.
        .filter((ability) => isNode(ability) && isSourceCondition(source, ability.condition))
        .flatMap(getNodes)) {
        if (
          type !== "triggered" ||
          !isNode(trigger) ||
          !seesChallenge(context, trigger, sourceId, challenge) ||
          !isSourceCondition(source, condition) ||
          !isSourceCondition(source, trigger.condition)
        ) {
          continue;
        }
        const { event } = trigger;
        for (const { amount, chosenBy, modifier, stat, target, type: kind } of getNodes(effect)) {
          const test = getHitTest(target, event, String(attackerId), source);
          switch (kind) {
            case "banish":
            case "return-to-hand":
              if (
                kind === "return-to-hand" &&
                event === "challenged" &&
                (target === "SELF" || (isNode(target) && target.ref === "self"))
              ) {
                // A banished defender that returns to hand has still left play; this one got away.
                return Number.POSITIVE_INFINITY;
              }
              if (!test) {
                break;
              }
              if (chosenBy !== "opponent") {
                if (ownCharacters.some(test)) return Number.POSITIVE_INFINITY;
                break;
              }
              // The actor picks the character, so it gives up the one that is worth the least.
              cost +=
                Math.min(...ownCharacters.map(getCharacterValue)) -
                (kind === "return-to-hand" ? CARD_IN_HAND_VALUE : 0);
              break;
            case "deal-damage":
            case "put-damage": {
              const damage =
                isNode(amount) && amount.type === "trigger-amount" && event === "damage"
                  ? dealt
                  : amount;
              if (test && typeof damage === "number") {
                hits.push({ damage, isDealt: kind === "deal-damage", test });
              }
              break;
            }
            case "modify-stat":
              if (
                attacker &&
                test?.(attacker) &&
                stat === "strength" &&
                typeof modifier === "number"
              ) {
                strengthLost -= modifier;
              }
              break;
            case "discard":
            case "lose-lore":
              if (/^(CHALLENGING_PLAYER|(EACH_)?OPPONENTS?)$/.test(String(target))) {
                const count =
                  amount === "all"
                    ? Number.POSITIVE_INFINITY
                    : typeof amount === "number"
                      ? amount
                      : 0;
                if (kind === "discard") cardsLost += count;
                else loreLost += count;
              }
              break;
          }
        }
      }
    }
  }

  const losesCharacter = ownCharacters.some((card) => {
    const resist = card.keywordValues?.resist ?? 0;
    const extra = hits
      .filter(({ test }) => test(card))
      .reduce((sum, { damage, isDealt }) => sum + Math.max(0, damage - (isDealt ? resist : 0)), 0);
    const inChallenge =
      String(card.id) === String(attackerId) ? (preview?.defenderDamageDealt ?? 0) : 0;
    return extra > 0 && extra + inChallenge >= getWillpowerLeft(card);
  });
  const defenderSurvives =
    strengthLost > 0 &&
    dealt - strengthLost < getWillpowerLeft(getProjectedCard(context, String(defenderId)));
  return losesCharacter || defenderSurvives
    ? Number.POSITIVE_INFINITY
    : cost +
        DISCARDED_CARD_VALUE * Math.min(cardsLost, own?.hand.length ?? 0) +
        LORE_VALUE * Math.min(loreLost, getPlayerLore(context, context.actorId));
}
