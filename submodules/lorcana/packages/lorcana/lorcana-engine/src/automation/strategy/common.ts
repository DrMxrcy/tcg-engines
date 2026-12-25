import type { CardInstanceId } from "#core";
import { DEFAULT_LORE_TO_WIN } from "../../runtime-moves/state/game-state-check";
import type { LorcanaProjectedCard } from "../../types";
import { definitionHasSelfStaticCanQuestTurnPlayed } from "../quest-while-drying";
import type { AutomatedActionCandidateHeuristic, AutomatedActionPlanningContext } from "../types";
import type { DetailedCandidateSummary, LoreRaceHeuristicPreferences } from "./internal-types";

export function compareNumbersAscending(left: number, right: number): number {
  return left - right;
}

export function compareNumbersDescending(left: number, right: number): number {
  return right - left;
}

export function compareBooleansDescending(left: boolean, right: boolean): number {
  if (left === right) {
    return 0;
  }

  return left ? -1 : 1;
}

export function createHeuristic(
  direction: AutomatedActionCandidateHeuristic["direction"],
  key: string,
  value: boolean | number | string,
): AutomatedActionCandidateHeuristic {
  return {
    direction,
    key,
    value,
  };
}

export function getProjectedCard(
  context: AutomatedActionPlanningContext,
  cardId: string,
): LorcanaProjectedCard | undefined {
  return context.board.cards[cardId];
}

export function getCardName(context: AutomatedActionPlanningContext, cardId: string): string {
  return getProjectedCard(context, cardId)?.fullName ?? cardId;
}

export function getPrintedLore(context: AutomatedActionPlanningContext, cardId: string): number {
  return getProjectedCard(context, cardId)?.lore ?? 0;
}

export function getPrintedCost(context: AutomatedActionPlanningContext, cardId: string): number {
  return getProjectedCard(context, cardId)?.playCost ?? 0;
}

export function resolveOpponentId(context: AutomatedActionPlanningContext): string | undefined {
  const removed = context.board.removedPlayers;
  return context.board.playerOrder.find(
    (playerId) => playerId !== context.actorId && !removed?.includes(playerId),
  );
}

export function getPlayerLore(
  context: AutomatedActionPlanningContext,
  playerId: string | undefined,
): number {
  if (!playerId) {
    return 0;
  }

  return context.board.players[playerId]?.lore ?? 0;
}

/** Lore the player needs to win: the match goal (e.g. Pack Rush 15) or a card-raised one. */
export function getPlayerLoreGoal(
  context: AutomatedActionPlanningContext,
  playerId: string | undefined,
): number {
  if (!playerId) {
    return DEFAULT_LORE_TO_WIN;
  }

  return context.board.players[playerId]?.loreToWin ?? DEFAULT_LORE_TO_WIN;
}

/** "Can quest the turn they're played", by keyword or on the card itself. */
function mayQuestWhileDrying(context: AutomatedActionPlanningContext, cardId: string): boolean {
  return (
    getProjectedCard(context, cardId)?.keywords?.includes("QuestWhileDrying") === true ||
    definitionHasSelfStaticCanQuestTurnPlayed(context.getCardDefinition(cardId as CardInstanceId))
  );
}

/** Lore a card in play gives if it quests now. Only characters quest (CR 4.5.1), never with Reckless. */
function getQuestLore(context: AutomatedActionPlanningContext, cardId: string): number {
  const card = getProjectedCard(context, cardId);
  const canQuest =
    card?.cardType === "character" &&
    card.exerted !== true &&
    (card.drying !== true || mayQuestWhileDrying(context, cardId)) &&
    card.hasReckless !== true &&
    card.hasQuestRestriction !== true;

  return canQuest ? Math.max(0, card.lore ?? 0) : 0;
}

export function getQuestPotentialForPlayer(
  context: AutomatedActionPlanningContext,
  playerId: string,
): number {
  const inPlay = context.board.players[playerId]?.play ?? [];

  return inPlay.reduce((total, cardId) => total + getQuestLore(context, String(cardId)), 0);
}

export function getQuestPotentialForPlayerExcluding(
  context: AutomatedActionPlanningContext,
  playerId: string,
  excludeCardId: string,
): number {
  const potential = getQuestPotentialForPlayer(context, playerId);
  const inPlay = context.board.players[playerId]?.play ?? [];

  return inPlay.some((cardId) => String(cardId) === excludeCardId)
    ? potential - getQuestLore(context, excludeCardId)
    : potential;
}

export function canActorReachLoreGoalByQuesting(context: AutomatedActionPlanningContext): boolean {
  const actorLore = getPlayerLore(context, context.actorId);
  const questPotential = getQuestPotentialForPlayer(context, context.actorId);

  return actorLore + questPotential >= getPlayerLoreGoal(context, context.actorId);
}

export function countCopiesInHand(
  context: AutomatedActionPlanningContext,
  actorId: string,
  cardId: string,
): number {
  const hand = context.board.players[actorId]?.hand ?? [];
  const targetCard = getProjectedCard(context, cardId);
  const targetKey = targetCard?.definitionId ?? targetCard?.fullName ?? cardId;

  return hand.reduce((count, currentCardId) => {
    const currentCard = getProjectedCard(context, String(currentCardId));
    const currentKey = currentCard?.definitionId ?? currentCard?.fullName ?? String(currentCardId);
    return currentKey === targetKey ? count + 1 : count;
  }, 0);
}

export function getAvailableInkForPlayer(
  context: AutomatedActionPlanningContext,
  playerId: string,
): number {
  const inkwell = context.board.players[playerId]?.inkwell ?? [];

  return inkwell.reduce((total, cardId) => {
    const card = getProjectedCard(context, String(cardId));
    return card?.exerted === true ? total : total + 1;
  }, 0);
}

export function isPermanentCardType(cardType: string | undefined): boolean {
  return cardType === "character" || cardType === "item" || cardType === "location";
}

export function getProjectedCardType(card: LorcanaProjectedCard | undefined): string | undefined {
  return (card as (LorcanaProjectedCard & { cardType?: string }) | undefined)?.cardType;
}

export function getFamilyOrder(
  candidateFamily: DetailedCandidateSummary["family"],
  prioritizeChallenge: boolean,
): number {
  const FAMILY_ORDER: Record<DetailedCandidateSummary["family"], number> = {
    chooseWhoGoesFirst: 0,
    alterHand: 1,
    resolveEffect: 2,
    resolveBag: 3,
    playCard: 4,
    quest: 4.5,
    putCardIntoInkwell: 5,
    activateAbility: 6,
    moveCharacterToLocation: 8,
    challenge: 9,
  };

  if (candidateFamily === "challenge" && prioritizeChallenge) {
    return FAMILY_ORDER.quest - 0.25;
  }

  return FAMILY_ORDER[candidateFamily];
}

export const LEGACY_LORE_RACE_HEURISTIC_PREFERENCES: LoreRaceHeuristicPreferences = {
  challengePriorityMode: "default",
  inkPrintedCostDirection: "desc",
  preferSimplePermanentDevelopment: false,
  playCardNetCostDirection: "asc",
};

export const DEFAULT_LORE_RACE_HEURISTIC_PREFERENCES: LoreRaceHeuristicPreferences = {
  challengePriorityMode: "default",
  inkPrintedCostDirection: "asc",
  preferSimplePermanentDevelopment: false,
  playCardNetCostDirection: "desc",
};

export const BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES: LoreRaceHeuristicPreferences = {
  challengePriorityMode: "board-control",
  inkPrintedCostDirection: "asc",
  preferSimplePermanentDevelopment: true,
  playCardNetCostDirection: "desc",
};

export const AGGRESSIVE_BOARD_CONTROL_LORE_RACE_HEURISTIC_PREFERENCES: LoreRaceHeuristicPreferences =
  {
    challengePriorityMode: "aggressive-board-control",
    inkPrintedCostDirection: "asc",
    preferSimplePermanentDevelopment: true,
    playCardNetCostDirection: "desc",
  };
