import type { LorcanaProjectedCard } from "../../types";
import type { AutomatedActionCandidate, AutomatedActionPlanningContext } from "../types";
import {
  getAvailableInkForPlayer,
  getPlayerLore,
  getPlayerLoreGoal,
  getPrintedCost,
  getPrintedLore,
  getProjectedCard,
  getProjectedCardType,
} from "./common";

// Points: 3 points are about one lore. The same scale as the board score of the turn lookahead.
export const LORE_VALUE = 3;
export const CARD_IN_HAND_VALUE = 1;
export const INK_VALUE = 0.8;
/** An item or location in play. */
export const OTHER_PERMANENT_VALUE = 1.5;
/** One more ink early in the game pays for a dearer card every turn after it. */
const EARLY_INK_VALUE = 3;
const EARLY_INK_LIMIT = 6;
/** The chance that an opponent takes an exposed character, as a share of its value. */
const EXPOSED_SHARE = 0.5;
/** An ability or a move to a location: the board does not show what it does. */
const OTHER_MOVE_VALUE = 1.5;

/** What a character is worth in play. */
export function getCharacterValue(stats: {
  damage?: number;
  lore?: number;
  strength?: number;
  willpower?: number;
}): number {
  const remainingWillpower = Math.max(0, (stats.willpower ?? 0) - (stats.damage ?? 0));
  return 1.5 * (stats.lore ?? 0) + 0.5 * ((stats.strength ?? 0) + remainingWillpower);
}

function getCardInPlayValue(card: LorcanaProjectedCard | undefined): number {
  return card && getProjectedCardType(card) === "character"
    ? getCharacterValue(card)
    : OTHER_PERMANENT_VALUE;
}

/** Whether an opposing character in play could banish this one in a challenge. */
function isExposedWhenExerted(context: AutomatedActionPlanningContext, cardId: string): boolean {
  const card = getProjectedCard(context, cardId);
  const remainingWillpower = (card?.willpower ?? 0) - (card?.damage ?? 0);
  return Object.entries(context.board.players).some(
    ([playerId, player]) =>
      playerId !== context.actorId &&
      player.play.some((id) => {
        const opposing = getProjectedCard(context, String(id));
        return (
          getProjectedCardType(opposing) === "character" &&
          (opposing?.strength ?? 0) >= remainingWillpower
        );
      }),
  );
}

function getQuestValue(context: AutomatedActionPlanningContext, cardId: string): number {
  const lore = getPrintedLore(context, cardId);
  if (
    getPlayerLore(context, context.actorId) + lore >=
    getPlayerLoreGoal(context, context.actorId)
  ) {
    return Number.POSITIVE_INFINITY;
  }
  const risk = isExposedWhenExerted(context, cardId)
    ? EXPOSED_SHARE * getCardInPlayValue(getProjectedCard(context, cardId))
    : 0;
  return LORE_VALUE * lore - risk;
}

function getChallengeValue(
  context: AutomatedActionPlanningContext,
  candidate: Extract<AutomatedActionCandidate, { family: "challenge" }>,
): number {
  const { preview } = candidate;
  const removed = getCardInPlayValue(getProjectedCard(context, String(candidate.defenderId)));
  const lost = getCardInPlayValue(getProjectedCard(context, String(candidate.attackerId)));
  return (
    (preview?.defenderWouldBeBanished ? removed : 0.5 * (preview?.attackerDamageDealt ?? 0)) -
    (preview?.attackerWouldBeBanished ? lost : 0.5 * (preview?.defenderDamageDealt ?? 0))
  );
}

function getPlayCardValue(
  context: AutomatedActionPlanningContext,
  candidate: Extract<AutomatedActionCandidate, { family: "playCard" }>,
): number {
  const cardId = String(candidate.cardId);
  const card = getProjectedCard(context, cardId);
  const gained =
    getProjectedCardType(card) === "character"
      ? getCharacterValue(card ?? {})
      : (context.getCardDefinition(candidate.cardId)?.cost ?? getPrintedCost(context, cardId));
  const { cost } = candidate;
  const covered =
    typeof cost === "object" && cost.cost === "shift"
      ? getCardInPlayValue(getProjectedCard(context, String(cost.shiftTarget)))
      : 0;
  return gained - covered - CARD_IN_HAND_VALUE;
}

/**
 * About what a move is worth for the actor, in points, from what the actor can
 * see: lore gained, characters won and lost, cards put into play. It looks at
 * the one move only, so it is a yardstick for how bad a mistake is, not a way
 * to rank moves.
 */
export function estimateMoveValue(
  context: AutomatedActionPlanningContext,
  candidate: AutomatedActionCandidate,
): number {
  switch (candidate.family) {
    case "quest":
      return getQuestValue(context, String(candidate.cardId));
    case "challenge":
      return getChallengeValue(context, candidate);
    case "playCard":
      return getPlayCardValue(context, candidate);
    case "putCardIntoInkwell":
      return getAvailableInkForPlayer(context, context.actorId) < EARLY_INK_LIMIT
        ? EARLY_INK_VALUE
        : INK_VALUE - CARD_IN_HAND_VALUE;
    default:
      return OTHER_MOVE_VALUE;
  }
}
