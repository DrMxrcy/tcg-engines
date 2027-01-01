import type {
  CommandResult,
  DeepReadonly,
  EngineMoveValidationResult,
  MatchRuntimeConfig,
  MatchStaticResources,
  CardInstanceId,
  PlayerId,
} from "#core";
import type { Effect, LorcanaCard, ScryDestination, ScryEffect } from "@tcg/lorcana-types";
import { toTwoSeatPlanningAdapter } from "./two-seat-chosen-opponent";
import { filterPlayersInGame } from "../runtime-moves/state/player-removal";
import { withStableState } from "../core/runtime/committed-state";
import { buildValidationContext } from "../core/runtime/match-runtime.utils";
import type { ChallengePreviewResult, PlayCardCostInput } from "../lorcana-engine-base";
import { lorcanaRuntimeConfig } from "../runtime-game";
import {
  getShiftRules,
  getSingTogetherThreshold,
  getSingerThresholdForInstance,
  isReadyAndNotDrying,
  isSongCard,
  resolveShiftTargetCandidates,
} from "../runtime-moves/rules/play-card-rules";
import {
  getControlledShiftTargetsInPlay,
  hasPutFiveCharactersOnDeckBottomShiftCost,
} from "../runtime-moves/moves/core/play-card";
import {
  getGrantedActivatedAbilities,
  findUnmetSelfPlayCondition,
  hasStaticChallengerFilteredRestriction,
  toStaticAbilityState,
} from "../runtime-moves/rules/static-ability-utils";
import { isCardPlayRestricted } from "../runtime-moves/rules/play-restrictions";
import { getOrBuildCommittedStateRegistry } from "../rules/static-effect-registry-cache";
import { getGrantedShiftInkCost, withGrantedShift } from "../runtime-moves/rules/granted-shift";
import { getEffectsForCard, withGrantedClassifications } from "../rules/static-effect-registry";
import {
  getScryDestinationMin,
  scryDestinationAcceptsDefinition,
} from "../runtime-moves/resolution/action-effects/scry-effect";
import { getAppliedCostReductions } from "../rules/derived-state";
import { cardHasName, getCardNameVariants, getMoveCost } from "../card-utils";
import { getRevealCardCostCandidateGroups } from "../runtime-moves/moves/abilities/reveal-card-cost-candidates";
import {
  analyzeEffectTargets,
  isLegalDamageMove,
  mustBeChosenForEffects,
} from "../targeting/runtime";
import { isChosenPlayerTarget } from "../targeting/runtime/target-resolver";
import { classifyEffectPolarity, classifyTargetedStepPolarity } from "./effect-polarity";
import type {
  ActivatedAbilityDefinition,
  BagEffectEntry,
  LorcanaCardDefinition,
  LorcanaMatchState,
  LorcanaProjectedBoardView,
  LorcanaProjectedCard,
  PendingActionEffect,
  ResolutionSelectionContext,
} from "../types";

import { createAutomatedActionBoardSnapshot } from "./decision-trace";
import {
  buildAutomatedActionDeckPlanningMetadata,
  buildAutomatedActionTargetLookups,
} from "./deck-profile";
import { deckAwareLoreRaceAutomatedActionStrategy } from "./deck-aware-strategy";
import { getImmediatePlanningEffect, inspectImmediateResolutionShape } from "./resolution-shape";
import {
  type AutomatedActionTargetPriorityContext,
  scoreAutomatedActionTargets,
} from "./target-priority";
import {
  DEFAULT_AUTOMATED_ACTION_MAX_EXECUTION_FAILURES,
  DEFAULT_AUTOMATED_ACTION_SEARCH_CAPS,
  type AutomatedActionAuthoritativeHints,
  type AutomatedActionBlockedState,
  type AutomatedActionCandidate,
  type AutomatedActionCandidateSummary,
  type AutomatedActionCostSelections,
  type AutomatedActionDecisionTrace,
  type AutomatedActionDestinationSelection,
  type AutomatedActionDiagnostic,
  type AutomatedActionEnumerationOptions,
  type AutomatedActionEnumerationResult,
  type AutomatedActionExecutionAttempt,
  type AutomatedActionExecutionOptions,
  type AutomatedActionExecutionResult,
  type AutomatedActionFallback,
  type AutomatedActionFamily,
  type AutomatedActionPlanningContext,
  type AutomatedActionResolutionVariant,
  type AutomatedActionSearchCaps,
  type AutomatedActionTargetId,
} from "./types";

type AutomatedActionPlannerAdapter = {
  actorId?: PlayerId;
  authoritativeHints?: AutomatedActionAuthoritativeHints;
  availableMoveIds: readonly string[];
  board: LorcanaProjectedBoardView;
  concede(actorId: PlayerId): CommandResult;
  createErrorResult(error: string, errorCode: string): CommandResult;
  createNoopResult(): CommandResult;
  executeCandidate(actorId: PlayerId, candidate: AutomatedActionCandidate): CommandResult;
  getDefinitionByInstanceId(cardId: CardInstanceId): LorcanaCardDefinition | undefined;
  passTurn(actorId: PlayerId): CommandResult;
  previewChallenge(
    attackerId: CardInstanceId,
    defenderId: CardInstanceId,
  ): ChallengePreviewResult | null;
  state: DeepReadonly<LorcanaMatchState>;
  staticResources: MatchStaticResources;
  validateCandidate(
    actorId: PlayerId,
    candidate: AutomatedActionCandidate,
  ): EngineMoveValidationResult;
};

type BagOrPendingEntry = {
  baseResolutionInput: {
    choiceIndex?: number;
    destinations?: AutomatedActionDestinationSelection[];
    eventSnapshot?: PendingActionEffect["resolutionInput"]["eventSnapshot"];
    namedCard?: string;
    resolveOptional?: boolean;
    selectionContext?: DeepReadonly<ResolutionSelectionContext>;
    targets?: readonly AutomatedActionTargetId[];
  };
  effect: Effect | undefined;
  sourceCardId: CardInstanceId;
};

type EffectInspectionNode = Effect & {
  choices?: Effect[];
  destinations?: Array<{ zone: string }>;
  effect?: Effect;
  effects?: Effect[];
  else?: Effect;
  falseEffect?: Effect;
  ifFalse?: Effect;
  ifTrue?: Effect;
  options?: Effect[];
  ordering?: string;
  steps?: Effect[];
  then?: Effect;
  trueEffect?: Effect;
};

type ActionAbilityDefinition = Extract<
  NonNullable<LorcanaCardDefinition["abilities"]>[number],
  { type: "action" }
>;
type ResolutionVariantPart = {
  choiceIndex?: number;
  destinations?: AutomatedActionDestinationSelection[];
  namedCard?: string;
  resolveOptional?: boolean;
  targets?: AutomatedActionTargetId[];
};

type PlannedAutomatedActions = {
  actorDeckSignature?: string;
  boardSnapshot: AutomatedActionDecisionTrace["boardSnapshot"];
  enumeration: AutomatedActionEnumerationResult;
  gameSegment?: string;
  informationPolicy: AutomatedActionDecisionTrace["informationPolicy"];
  opponentKnowledgeSource: AutomatedActionDecisionTrace["opponentKnowledgeSource"];
  orderedCandidateSummaries: AutomatedActionCandidateSummary[];
  phase?: string;
  step?: string | null;
  strategyName: string;
  turnNumber: number;
};

function mergeSearchCaps(
  caps: Partial<AutomatedActionSearchCaps> | undefined,
): AutomatedActionSearchCaps {
  return {
    ...DEFAULT_AUTOMATED_ACTION_SEARCH_CAPS,
    ...caps,
  };
}

function isMoveAvailable(
  adapter: AutomatedActionPlannerAdapter,
  moveId: AutomatedActionCandidate["family"],
): boolean {
  return adapter.availableMoveIds.includes(moveId);
}

function getPlayerZoneCardIds(
  board: LorcanaProjectedBoardView,
  playerId: PlayerId,
  zone: "hand" | "play" | "inkwell" | "discard" | "command",
): CardInstanceId[] {
  const playerBoard = board.players[playerId];
  if (!playerBoard) {
    return [];
  }

  const rawCards =
    zone === "hand"
      ? playerBoard.hand
      : zone === "play"
        ? playerBoard.play
        : zone === "inkwell"
          ? playerBoard.inkwell
          : zone === "command"
            ? (playerBoard.command ?? [])
            : playerBoard.discard;

  return rawCards.map((cardId) => String(cardId) as CardInstanceId);
}

function getProjectedCard(
  board: LorcanaProjectedBoardView,
  cardId: CardInstanceId,
): LorcanaProjectedCard | undefined {
  return board.cards[String(cardId)];
}

function getCardName(board: LorcanaProjectedBoardView, cardId: CardInstanceId): string {
  return getProjectedCard(board, cardId)?.fullName ?? String(cardId);
}

function getPrintedCost(board: LorcanaProjectedBoardView, cardId: CardInstanceId): number {
  return getProjectedCard(board, cardId)?.playCost ?? 0;
}

function getPrintedLore(board: LorcanaProjectedBoardView, cardId: CardInstanceId): number {
  return getProjectedCard(board, cardId)?.lore ?? 0;
}

function compareCardIds(
  board: LorcanaProjectedBoardView,
  left: CardInstanceId,
  right: CardInstanceId,
): number {
  const leftName = getCardName(board, left);
  const rightName = getCardName(board, right);
  const nameOrder = leftName.localeCompare(rightName);
  if (nameOrder !== 0) {
    return nameOrder;
  }

  return String(left).localeCompare(String(right));
}

function stableSortIds(
  board: LorcanaProjectedBoardView,
  ids: readonly CardInstanceId[],
): CardInstanceId[] {
  return [...ids].sort((left, right) => compareCardIds(board, left, right));
}

function compareTargetIds(
  board: LorcanaProjectedBoardView,
  left: AutomatedActionTargetId,
  right: AutomatedActionTargetId,
): number {
  const leftCard = board.cards[String(left)];
  const rightCard = board.cards[String(right)];

  if (leftCard && rightCard) {
    return compareCardIds(board, left as CardInstanceId, right as CardInstanceId);
  }

  return String(left).localeCompare(String(right));
}

function getAvailableInkForPlayer(board: LorcanaProjectedBoardView, playerId: PlayerId): number {
  return (board.players[playerId]?.inkwell ?? []).reduce((total, cardId) => {
    const card = getProjectedCard(board, String(cardId) as CardInstanceId);
    return card?.exerted === true ? total : total + 1;
  }, 0);
}

function getStandardCostReductionTolerance(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
  cardDef: LorcanaCardDefinition,
  cardId: CardInstanceId,
): number {
  const projected = getProjectedCard(adapter.board, cardId);
  const registry = getOrBuildCommittedStateRegistry({
    state: adapter.state as LorcanaMatchState,
    definitionsKey: adapter,
    getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
  });
  const application = getAppliedCostReductions({
    definition: cardDef,
    state: adapter.state as LorcanaMatchState,
    cardInstanceId: cardId,
    ownerID: projected?.ownerId ?? actorId,
    zoneID: projected?.zone ?? "hand",
    actorPlayerId: actorId,
    getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
    playMethod: "standard",
    registry,
  });

  return Math.max(0, application.reductionAmount);
}

function isPermanentCard(card: LorcanaProjectedCard | undefined): boolean {
  return (
    card?.cardType === "character" || card?.cardType === "item" || card?.cardType === "location"
  );
}

function getFutureDrawScore(
  board: LorcanaProjectedBoardView,
  actorId: PlayerId,
  cardId: CardInstanceId,
): number {
  const card = getProjectedCard(board, cardId);
  const cost = card?.playCost ?? 0;
  const lore = card?.lore ?? 0;
  const inkable = card?.canBePutInInkwell === true;
  const availableNextTurn =
    getAvailableInkForPlayer(board, actorId) +
    (board.players[actorId]?.canAddCardToInkwell === true ? 1 : 0);

  let score = 0;
  score += inkable ? 3 : -2;
  score += isPermanentCard(card) ? 1 : 0;
  score += lore * 2;
  score += cost <= 2 ? 3 : cost <= 4 ? 1 : -Math.min(3, cost - 4);
  score += cost <= availableNextTurn ? 2 : 0;
  return score;
}

function buildTargetPriorityContext(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
}): AutomatedActionTargetPriorityContext {
  return {
    actorId: args.analysisPlayerId,
    board: args.adapter.board,
    ...buildAutomatedActionTargetLookups({
      actorId: args.analysisPlayerId,
      board: args.adapter.board,
      staticResources: args.adapter.staticResources,
    }),
  };
}

function prioritizeTargetIds(args: {
  effect?: Effect;
  family: AutomatedActionFamily;
  priorityContext: AutomatedActionTargetPriorityContext;
  sourceCardId: CardInstanceId;
  targets: readonly AutomatedActionTargetId[];
}): AutomatedActionTargetId[] {
  const sourceDefinitionId = args.priorityContext.getCardDefinition(args.sourceCardId)?.id;
  const sourceRoles = args.priorityContext.getCardRoles(args.sourceCardId);
  const polarity = classifyTargetedStepPolarity(args.effect).polarity;
  const scoreByTargetId = new Map<AutomatedActionTargetId, number>();

  const getScore = (targetId: AutomatedActionTargetId): number => {
    const existingScore = scoreByTargetId.get(targetId);
    if (typeof existingScore === "number") {
      return existingScore;
    }

    const score = scoreAutomatedActionTargets({
      context: args.priorityContext,
      effectPolarity: polarity,
      family: args.family,
      sourceDefinitionId,
      sourceRoles,
      targets: [targetId],
    }).score;
    scoreByTargetId.set(targetId, score);
    return score;
  };

  return [...args.targets].sort((left, right) => {
    const scoreOrder = getScore(right) - getScore(left);
    if (scoreOrder !== 0) {
      return scoreOrder;
    }

    return compareTargetIds(args.priorityContext.board, left, right);
  });
}

function prioritizeTargetVariants(args: {
  effect?: Effect;
  family: AutomatedActionFamily;
  priorityContext: AutomatedActionTargetPriorityContext;
  sourceCardId: CardInstanceId;
  targetVariants: readonly AutomatedActionTargetId[][];
}): AutomatedActionTargetId[][] {
  const sourceDefinitionId = args.priorityContext.getCardDefinition(args.sourceCardId)?.id;
  const sourceRoles = args.priorityContext.getCardRoles(args.sourceCardId);
  const polarity = classifyTargetedStepPolarity(args.effect).polarity;
  const scoreByVariantKey = new Map<string, number>();

  const getScore = (targets: readonly AutomatedActionTargetId[]): number => {
    const key = targets.join("|");
    const existingScore = scoreByVariantKey.get(key);
    if (typeof existingScore === "number") {
      return existingScore;
    }

    const score = scoreAutomatedActionTargets({
      context: args.priorityContext,
      effectPolarity: polarity,
      family: args.family,
      sourceDefinitionId,
      sourceRoles,
      targets,
    }).score;
    scoreByVariantKey.set(key, score);
    return score;
  };

  return [...args.targetVariants].sort((left, right) => {
    const scoreOrder = getScore(right) - getScore(left);
    if (scoreOrder !== 0) {
      return scoreOrder;
    }

    const sharedLength = Math.min(left.length, right.length);
    for (let index = 0; index < sharedLength; index += 1) {
      const targetOrder = compareTargetIds(args.priorityContext.board, left[index]!, right[index]!);
      if (targetOrder !== 0) {
        return targetOrder;
      }
    }

    return left.length - right.length;
  });
}

function getAcquisitionScore(
  board: LorcanaProjectedBoardView,
  cardId: CardInstanceId,
  zone: string,
): number {
  const card = getProjectedCard(board, cardId);
  const cost = card?.playCost ?? 0;
  const lore = card?.lore ?? 0;
  const permanentBonus = isPermanentCard(card) ? 1 : 0;
  const inkableBonus = card?.canBePutInInkwell === true ? 1 : 0;

  if (zone === "play") {
    return cost * 4 + lore * 2 + permanentBonus;
  }

  if (zone === "hand") {
    return cost * 3 + lore * 2 + permanentBonus + inkableBonus;
  }

  return cost + lore + permanentBonus + inkableBonus;
}

function compareCardsByFutureDrawValue(
  board: LorcanaProjectedBoardView,
  actorId: PlayerId,
  left: CardInstanceId,
  right: CardInstanceId,
): number {
  const scoreDelta =
    getFutureDrawScore(board, actorId, right) - getFutureDrawScore(board, actorId, left);
  if (scoreDelta !== 0) {
    return scoreDelta;
  }

  return compareCardIds(board, left, right);
}

function compareCardsByAcquisitionValue(
  board: LorcanaProjectedBoardView,
  zone: string,
  left: CardInstanceId,
  right: CardInstanceId,
): number {
  const scoreDelta =
    getAcquisitionScore(board, right, zone) - getAcquisitionScore(board, left, zone);
  if (scoreDelta !== 0) {
    return scoreDelta;
  }

  return compareCardIds(board, left, right);
}

function countVisibleDefinitionsForPlayer(
  adapter: AutomatedActionPlannerAdapter,
  playerId: PlayerId,
): Map<string, number> {
  const counts = new Map<string, number>();
  const zones: Array<"hand" | "play" | "inkwell" | "discard"> = [
    "hand",
    "play",
    "inkwell",
    "discard",
  ];

  for (const zone of zones) {
    for (const cardId of getPlayerZoneCardIds(adapter.board, playerId, zone)) {
      const projectedCard = getProjectedCard(adapter.board, cardId);
      const definitionId = projectedCard?.definitionId;
      if (!definitionId) {
        continue;
      }

      counts.set(definitionId, (counts.get(definitionId) ?? 0) + 1);
    }
  }

  return counts;
}

function buildNamedCardCandidates(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  searchCaps: AutomatedActionSearchCaps;
}): string[] {
  const { adapter, analysisPlayerId, searchCaps } = args;
  const deckMetadata = buildAutomatedActionDeckPlanningMetadata({
    actorId: analysisPlayerId,
    authoritativeHints: adapter.authoritativeHints,
    board: adapter.board,
    staticResources: adapter.staticResources,
  });
  const deckProfile = deckMetadata.deckProfilesByPlayer[analysisPlayerId];
  if (!deckProfile) {
    return [];
  }

  const visibleDefinitionCounts = countVisibleDefinitionsForPlayer(adapter, analysisPlayerId);
  const candidateLimit = Math.max(1, Math.min(searchCaps.choiceIndices, 4));
  const rankedNames = deckProfile.cards
    .map((card) => ({
      cost: card.cost,
      fullName: card.fullName,
      lore: card.lore,
      remainingCopies: Math.max(
        0,
        card.count - (visibleDefinitionCounts.get(card.definitionId) ?? 0),
      ),
      totalCopies: card.count,
    }))
    .filter((card) => card.remainingCopies > 0)
    .sort((left, right) => {
      if (left.remainingCopies !== right.remainingCopies) {
        return right.remainingCopies - left.remainingCopies;
      }
      if (left.cost !== right.cost) {
        return right.cost - left.cost;
      }
      if (left.lore !== right.lore) {
        return right.lore - left.lore;
      }
      return left.fullName.localeCompare(right.fullName);
    })
    .slice(0, candidateLimit)
    .map((card) => card.fullName);

  if (rankedNames.length > 0) {
    return rankedNames;
  }

  return deckProfile.cards
    .slice()
    .sort((left, right) => {
      if (left.count !== right.count) {
        return right.count - left.count;
      }
      if (left.cost !== right.cost) {
        return right.cost - left.cost;
      }
      if (left.lore !== right.lore) {
        return right.lore - left.lore;
      }
      return left.fullName.localeCompare(right.fullName);
    })
    .slice(0, candidateLimit)
    .map((card) => card.fullName);
}

function cardMatchesScryDestination(
  adapter: AutomatedActionPlannerAdapter,
  cardId: CardInstanceId,
  destination: ScryDestination,
  playerId: PlayerId,
): boolean {
  // The engine rejects a "play" pick whose self-play condition is unmet (CR 4.3.2).
  if (
    destination.zone === "play" &&
    findUnmetSelfPlayCondition({
      definition: adapter.getDefinitionByInstanceId(cardId),
      state: toStaticAbilityState(adapter.state as LorcanaMatchState),
      controllerId: playerId,
      getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
    })
  ) {
    return false;
  }
  // The engine also rejects a "play" pick an effect forbids ("can't play actions").
  const state = adapter.state as LorcanaMatchState;
  if (
    destination.zone === "play" &&
    isCardPlayRestricted({
      definition: adapter.getDefinitionByInstanceId(cardId),
      playerId,
      currentTurn: state.ctx.status.turn ?? 1,
      temporaryPlayerRestrictions: state.G.temporaryPlayerRestrictions,
      getStaticRegistry: () => ({
        registry: getOrBuildCommittedStateRegistry({
          state,
          definitionsKey: adapter,
          getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
        }),
        state: toStaticAbilityState(state),
      }),
    })
  ) {
    return false;
  }
  // The validator's own filter check: a planned selection must never fail
  // validateScrySelection, or the bag item stays open and the actor stalls.
  return scryDestinationAcceptsDefinition(adapter.getDefinitionByInstanceId(cardId), destination);
}

/**
 * Returns true when the scry effect's target or chooser is a non-controller player.
 * In that case, the engine creates a pending effect for the other player and the
 * automation planner must not pre-plan destinations.
 */
function scryEffectDelegatesToOtherPlayer(scryEffect: ScryEffect): boolean {
  const CONTROLLER_ALIASES = new Set<string | undefined>([undefined, "CONTROLLER", "SELF"]);
  return (
    !CONTROLLER_ALIASES.has(scryEffect.target as string | undefined) ||
    !CONTROLLER_ALIASES.has(scryEffect.chooser as string | undefined)
  );
}

function findAutomatableScryEffect(effect: Effect | undefined): ScryEffect | undefined {
  if (!effect || typeof effect !== "object") {
    return undefined;
  }

  const node = effect as EffectInspectionNode;
  if (node.type === "scry" && Array.isArray(node.destinations) && node.destinations.length > 0) {
    return node as ScryEffect;
  }

  const nestedEffects: Array<Effect | undefined> = [
    node.effect,
    node.then,
    node.else,
    node.ifTrue,
    node.ifFalse,
    node.trueEffect,
    node.falseEffect,
    ...(node.effects ?? []),
    ...(node.steps ?? []),
    ...(node.options ?? []),
    ...(node.choices ?? []),
  ];

  for (const nestedEffect of nestedEffects) {
    const nestedScry = findAutomatableScryEffect(nestedEffect);
    if (nestedScry) {
      return nestedScry;
    }
  }

  return undefined;
}

function getScryLookedAtCardIds(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  baseResolutionInput?: BagOrPendingEntry["baseResolutionInput"];
  scryEffect: ScryEffect;
}): CardInstanceId[] {
  const { adapter, analysisPlayerId, baseResolutionInput, scryEffect } = args;
  const revealedCardIds = baseResolutionInput?.eventSnapshot?.revealedCardIds;
  if (Array.isArray(revealedCardIds) && revealedCardIds.length > 0) {
    return revealedCardIds.map((cardId) => String(cardId) as CardInstanceId);
  }

  const amount =
    typeof scryEffect.amount === "number" ? Math.max(0, Math.floor(scryEffect.amount)) : 0;
  if (amount === 0) {
    return [];
  }

  const context = buildReadContext(adapter, analysisPlayerId);
  const deckCards = context.framework.zones.getCards({
    zone: "deck",
    playerId: analysisPlayerId,
  }) as CardInstanceId[];

  // Deck zone array: index 0 = bottom of deck, last index = top of deck. Scry
  // looks at the top N cards, as getScryLookedAtCards does when it validates.
  const count = Math.min(amount, deckCards.length);
  return deckCards.slice(deckCards.length - count);
}

function buildScryDestinations(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  baseResolutionInput?: BagOrPendingEntry["baseResolutionInput"];
  scryEffect: ScryEffect;
}): AutomatedActionDestinationSelection[] | null {
  const { adapter, analysisPlayerId, baseResolutionInput, scryEffect } = args;
  if (baseResolutionInput?.destinations) {
    return baseResolutionInput.destinations.map((destination) => ({
      zone: destination.zone,
      cards: [...destination.cards],
    }));
  }

  const lookedAtCards = getScryLookedAtCardIds({
    adapter,
    analysisPlayerId,
    baseResolutionInput,
    scryEffect,
  });
  if (lookedAtCards.length === 0) {
    return [];
  }

  const destinationRules = Array.isArray(scryEffect.destinations) ? scryEffect.destinations : [];
  let remaining = [...lookedAtCards];
  const selections: AutomatedActionDestinationSelection[] = [];
  // Same minimums as validateScrySelection (requiresLookedAtLeast lifts one).
  const mins = destinationRules.map((destination) =>
    Math.max(
      0,
      Math.floor(
        getScryDestinationMin(
          destination,
          lookedAtCards.length,
          () =>
            lookedAtCards.filter((cardId) =>
              cardMatchesScryDestination(adapter, cardId, destination, analysisPlayerId),
            ).length,
        ),
      ),
    ),
  );

  for (const [index, destination] of destinationRules.entries()) {
    const min = mins[index]!;
    // Leave enough cards for the later destinations' minimums (e.g. "one on top
    // or bottom, the other into your inkwell").
    const reservedForLater = mins.slice(index + 1).reduce((sum, value) => sum + value, 0);
    const available = Math.max(0, remaining.length - reservedForLater);
    const max = Math.min(
      typeof destination.max === "number" && Number.isFinite(destination.max)
        ? Math.max(0, Math.floor(destination.max))
        : remaining.length,
      available,
    );
    const matchingCards = remaining.filter((cardId) =>
      cardMatchesScryDestination(adapter, cardId, destination, analysisPlayerId),
    );
    const sortCards =
      destination.zone === "deck-top"
        ? (left: CardInstanceId, right: CardInstanceId) =>
            compareCardsByFutureDrawValue(adapter.board, analysisPlayerId, left, right)
        : destination.zone === "deck-bottom"
          ? (left: CardInstanceId, right: CardInstanceId) =>
              compareCardsByFutureDrawValue(adapter.board, analysisPlayerId, right, left)
          : (left: CardInstanceId, right: CardInstanceId) =>
              compareCardsByAcquisitionValue(adapter.board, destination.zone, left, right);

    // A remainder destination takes what is left, within its filter and max, as
    // validateScrySelection fills it.
    let cards = [...matchingCards].sort(sortCards).slice(0, max);

    if (
      destination.zone === "deck-top" &&
      destination.remainder !== true &&
      min === 0 &&
      cards.length === 1 &&
      (() => {
        const card = getProjectedCard(adapter.board, cards[0]!);
        const obviouslyWeakTopDeck =
          card?.canBePutInInkwell !== true && (card?.playCost ?? 0) >= 5 && (card?.lore ?? 0) <= 1;
        return (
          obviouslyWeakTopDeck || getFutureDrawScore(adapter.board, analysisPlayerId, cards[0]!) < 0
        );
      })()
    ) {
      cards = [];
    }

    if (cards.length < min) {
      return null;
    }

    selections.push({
      zone: destination.zone,
      cards,
    });

    if (cards.length > 0) {
      const selected = new Set(cards);
      remaining = remaining.filter((cardId) => !selected.has(cardId));
    }
  }

  return selections;
}

function getCandidateKey(candidate: AutomatedActionCandidate): string {
  switch (candidate.family) {
    case "chooseWhoGoesFirst":
      return `chooseWhoGoesFirst:${candidate.firstPlayerId}`;
    case "alterHand":
      return `alterHand:${candidate.plan}:${candidate.cardsToMulligan.join(",")}`;
    case "resolveBag":
      return `resolveBag:${candidate.bagId}:${candidate.choiceIndex ?? ""}:${candidate.namedCard ?? ""}:${candidate.resolveOptional ?? ""}:${candidate.targets?.join(",") ?? ""}:${candidate.destinations?.map((destination) => `${destination.zone}:${destination.cards.join(",")}`).join("|") ?? ""}`;
    case "resolveEffect":
      return `resolveEffect:${candidate.effectId}:${candidate.choiceIndex ?? ""}:${candidate.namedCard ?? ""}:${candidate.resolveOptional ?? ""}:${candidate.targets?.join(",") ?? ""}:${candidate.destinations?.map((destination) => `${destination.zone}:${destination.cards.join(",")}`).join("|") ?? ""}`;
    case "putCardIntoInkwell":
      return `putCardIntoInkwell:${candidate.cardId}`;
    case "playCard":
      return `playCard:${candidate.cardId}:${typeof candidate.cost === "object" ? JSON.stringify(candidate.cost) : candidate.cost}:${candidate.choiceIndex ?? ""}:${candidate.resolveOptional ?? ""}:${candidate.targets?.join(",") ?? ""}`;
    case "activateAbility":
      return `activateAbility:${candidate.cardId}:${candidate.abilityIndex}:${candidate.choiceIndex ?? ""}:${candidate.targets?.join(",") ?? ""}:${candidate.costs?.banishCharacters?.join(",") ?? ""}:${candidate.costs?.banishItems?.join(",") ?? ""}:${candidate.costs?.discardCards?.join(",") ?? ""}:${candidate.costs?.exertCharacters?.join(",") ?? ""}:${candidate.costs?.exertItems?.join(",") ?? ""}:${candidate.costs?.revealCards?.join(",") ?? ""}`;
    case "quest":
      return `quest:${candidate.cardId}`;
    case "challenge":
      return `challenge:${candidate.attackerId}:${candidate.defenderId}`;
    case "moveCharacterToLocation":
      return `moveCharacterToLocation:${candidate.characterId}:${candidate.locationId}`;
  }
}

function enumerateBoundedCombinations<T>(
  items: readonly T[],
  minLength: number,
  maxLength: number,
  cap: number,
): { combinations: T[][]; overflow: boolean } {
  const combinations: T[][] = [];
  const boundedMin = Math.max(0, minLength);
  const boundedMax = Math.max(boundedMin, Math.min(maxLength, items.length));
  let overflow = false;

  const visit = (startIndex: number, current: T[]): void => {
    if (overflow) {
      return;
    }

    if (current.length >= boundedMin && current.length <= boundedMax) {
      combinations.push([...current]);
      if (combinations.length > cap) {
        overflow = true;
        return;
      }
    }

    if (current.length === boundedMax) {
      return;
    }

    // Stop where too few items are left to reach the minimum.
    const lastIndex = items.length - Math.max(1, boundedMin - current.length);
    for (let index = startIndex; index <= lastIndex; index += 1) {
      current.push(items[index]!);
      visit(index + 1, current);
      current.pop();
      if (overflow) {
        return;
      }
    }
  };

  visit(0, []);
  return {
    combinations: combinations.slice(0, cap),
    overflow,
  };
}

const COUNT_SATURATED = Number.MAX_SAFE_INTEGER;

// Exact counts for the overflow diagnostics, saturating instead of overflowing
// a double: the enumerators stop at their cap, so the real size is computed.
function saturatingMultiply(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : a > COUNT_SATURATED / b ? COUNT_SATURATED : a * b;
}

function countOrderings(length: number): number {
  let count = 1;
  for (let factor = 2; factor <= length; factor += 1) {
    count = saturatingMultiply(count, factor);
  }
  return count;
}

function greatestCommonDivisor(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

/**
 * Number of combinations of minLength..maxLength items out of size. Saturates at
 * COUNT_SATURATED and stays there: a saturated count is a lower bound, never divided
 * back below the saturation mark. Exported for tests.
 */
export function countBoundedCombinations(
  size: number,
  minLength: number,
  maxLength: number,
): number {
  const boundedMin = Math.max(0, minLength);
  const boundedMax = Math.min(Math.max(boundedMin, maxLength), size);
  let total = 0;
  for (let length = boundedMin; length <= boundedMax; length += 1) {
    // C(size - length + step, step) for step = 1..length: each value is an integer and
    // the sequence only grows, so once one saturates, C(size, length) is past it too.
    // Dividing by the common factor first keeps every step exact below the saturation mark.
    let choose = 1;
    for (let step = 1; step <= length; step += 1) {
      const divisor = greatestCommonDivisor(choose, step);
      choose = saturatingMultiply(choose / divisor, (size - length + step) / (step / divisor));
      if (choose >= COUNT_SATURATED) {
        return COUNT_SATURATED;
      }
    }
    total = Math.min(COUNT_SATURATED, total + choose);
    if (total >= COUNT_SATURATED) {
      return COUNT_SATURATED;
    }
  }
  return total;
}

function noteLowerBound(reason: string, count: number, lowerBound = false): string {
  return lowerBound || count >= COUNT_SATURATED ? `${reason} (count is a lower bound)` : reason;
}

/**
 * How many target combinations one selection keeps before ordering and validation.
 * Enough for every combination of any single size out of the capped pool,
 * C(targetPool, floor(targetPool / 2)) (70 for the default pool of 8), so a fixed-count
 * choice ("choose 3 of 6", 20 combinations) is never cut and a validator that accepts
 * only a late combination still gets it. Never below targetCombinationsPerFamily and
 * never above targetCombinationsPerFamily x targetPool (128 by default), so a large
 * configured pool stays bounded. A range ("up to N") past the budget keeps its
 * highest-priority combinations.
 */
function getTargetCombinationBudget(searchCaps: AutomatedActionSearchCaps): number {
  const pool = Math.max(0, searchCaps.targetPool);
  const half = Math.floor(pool / 2);
  return Math.max(
    searchCaps.targetCombinationsPerFamily,
    Math.min(
      countBoundedCombinations(pool, half, half),
      saturatingMultiply(searchCaps.targetCombinationsPerFamily, Math.max(1, pool)),
    ),
  );
}

/**
 * How many targets are looked at. A choice of more cards than the cap needs them all: cut to
 * just enough, one answer would be left to choose from. Its combinations stop at the budget.
 */
function getTargetPoolCap(searchCaps: AutomatedActionSearchCaps, minSelections: number): number {
  return minSelections >= searchCaps.targetPool ? Number.POSITIVE_INFINITY : searchCaps.targetPool;
}

function cartesianProduct<T>(
  groups: readonly T[][],
  cap: number,
): { overflow: boolean; values: T[][] } {
  if (groups.length === 0) {
    return { overflow: false, values: [[]] };
  }

  // Past the cap, keep the first combinations instead of none: an empty
  // product leaves the planner with no answer at all, not even declining a may.
  let overflow = false;
  let values: T[][] = [[]];
  for (const group of groups) {
    const next: T[][] = [];
    expand: for (const prefix of values) {
      for (const value of group) {
        if (next.length >= cap) {
          overflow = true;
          break expand;
        }
        next.push([...prefix, value]);
      }
    }
    values = next;
  }

  return { overflow, values };
}

function buildReadContext(adapter: AutomatedActionPlannerAdapter, actorId: PlayerId) {
  return buildValidationContext({
    state: adapter.state as LorcanaMatchState,
    playerId: actorId,
    input: { args: {} },
    config: lorcanaRuntimeConfig as unknown as MatchRuntimeConfig,
    staticResources: adapter.staticResources,
    gameEnded: adapter.board.status === "finished",
    validationMode: "preflight",
  });
}

function pushValidationDiagnostic(
  diagnostics: AutomatedActionDiagnostic[],
  candidate: AutomatedActionCandidate,
  validation: EngineMoveValidationResult,
): void {
  diagnostics.push({
    kind: "validation-reject",
    family: candidate.family,
    reason: validation.reason ?? "Candidate validation rejected the action",
    code: validation.code,
    candidate,
  });
}

function addValidatedCandidate(
  adapter: AutomatedActionPlannerAdapter,
  diagnostics: AutomatedActionDiagnostic[],
  actorId: PlayerId,
  candidates: AutomatedActionCandidate[],
  candidate: AutomatedActionCandidate,
): void {
  const validation = adapter.validateCandidate(actorId, candidate);
  if (!validation.valid) {
    const paidWithDrops =
      validation.code === "INSUFFICIENT_INK"
        ? withInkDropPayment(adapter, actorId, candidate)
        : undefined;
    if (paidWithDrops) {
      candidates.push(paidWithDrops);
      return;
    }
    pushValidationDiagnostic(diagnostics, candidate, validation);
    return;
  }

  candidates.push(candidate);
}

/** The same action, with the fewest ink drops that make up for the missing ink. */
function withInkDropPayment(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
  candidate: AutomatedActionCandidate,
): AutomatedActionCandidate | undefined {
  if (
    candidate.family !== "playCard" &&
    candidate.family !== "activateAbility" &&
    candidate.family !== "moveCharacterToLocation"
  ) {
    return undefined;
  }
  const heldDrops = adapter.board.players[actorId]?.inkDrops ?? 0;
  for (let inkDrops = 1; inkDrops <= heldDrops; inkDrops += 1) {
    const paid = { ...candidate, inkDrops };
    if (adapter.validateCandidate(actorId, paid).valid) {
      return paid;
    }
  }
  return undefined;
}

function selectZoneCards(
  board: LorcanaProjectedBoardView,
  ownerId: PlayerId,
  zone: "deck" | "hand" | "play" | "inkwell" | "discard",
): LorcanaProjectedCard[] {
  const playerBoard = board.players[ownerId];
  if (!playerBoard) {
    return [];
  }

  const zoneCards =
    zone === "deck"
      ? playerBoard.deckTop
        ? [playerBoard.deckTop]
        : []
      : zone === "hand"
        ? playerBoard.hand
        : zone === "play"
          ? playerBoard.play
          : zone === "inkwell"
            ? playerBoard.inkwell
            : playerBoard.discard;

  return zoneCards
    .map((cardId) => board.cards[String(cardId)])
    .filter((card): card is LorcanaProjectedCard => Boolean(card));
}

function resolveOrRequiredSelectionCount(count: unknown): number {
  if (typeof count === "number" && Number.isFinite(count)) {
    return Math.max(0, Math.floor(count));
  }

  return 1;
}

function getOrTargetPlayerIds(
  board: LorcanaProjectedBoardView,
  target: unknown,
  controllerId: PlayerId,
): PlayerId[] {
  const playerOrder = filterPlayersInGame(board, board.playerOrder);
  switch (target) {
    case "OPPONENT":
    case "OPPONENTS":
    case "EACH_OPPONENT":
      return playerOrder.filter((playerId) => playerId !== controllerId);
    case "EACH_PLAYER":
    case "ALL_PLAYERS":
      return playerOrder;
    case "CONTROLLER":
    case "CURRENT_TURN":
    default:
      return [controllerId];
  }
}

const SELF_TARGETS: ReadonlySet<string> = new Set([
  "SELF",
  "THIS_CHARACTER",
  "THIS_ITEM",
  "THIS_LOCATION",
]);

function isProjectedOrOptionLegal(
  adapter: AutomatedActionPlannerAdapter,
  effect: Effect | undefined,
  controllerId: PlayerId,
  sourceCardId: CardInstanceId,
): boolean {
  if (!effect || typeof effect !== "object") {
    return false;
  }

  const effectRecord = effect as EffectInspectionNode;
  const effectType = effectRecord.type;

  if (effectType === "sequence") {
    const nestedEffects = Array.isArray(effectRecord.steps)
      ? effectRecord.steps
      : Array.isArray(effectRecord.effects)
        ? effectRecord.effects
        : [];
    const firstNestedEffect = nestedEffects[0] as Effect | undefined;
    return firstNestedEffect
      ? isProjectedOrOptionLegal(adapter, firstNestedEffect, controllerId, sourceCardId)
      : false;
  }

  if (effectType === "discard") {
    const requiredCount =
      effectRecord.amount === "all" ? 1 : resolveOrRequiredSelectionCount(effectRecord.amount);
    const filter =
      effectRecord.filter && typeof effectRecord.filter === "object"
        ? (effectRecord.filter as Record<string, unknown>)
        : undefined;
    const sourceZone =
      effectRecord.from === "deck" ||
      effectRecord.from === "hand" ||
      effectRecord.from === "play" ||
      effectRecord.from === "discard" ||
      effectRecord.from === "inkwell"
        ? effectRecord.from
        : "hand";

    return getOrTargetPlayerIds(adapter.board, effectRecord.target, controllerId).every(
      (playerId) => {
        const candidates = selectZoneCards(adapter.board, playerId, sourceZone).filter((card) => {
          const definition = adapter.getDefinitionByInstanceId(card.id as CardInstanceId);
          if (!definition) {
            return false;
          }

          const cardType = typeof filter?.cardType === "string" ? filter.cardType : undefined;
          const notCardType =
            typeof filter?.notCardType === "string" ? filter.notCardType : undefined;
          const classification =
            typeof filter?.classification === "string" ? filter.classification : undefined;
          const maxCost = typeof filter?.maxCost === "number" ? filter.maxCost : undefined;

          if (cardType && definition.cardType !== cardType) {
            return false;
          }
          if (notCardType && definition.cardType === notCardType) {
            return false;
          }
          if (
            classification &&
            !(
              ("classifications" in definition ? definition.classifications : undefined) ?? []
            ).some((candidateClassification: string) => candidateClassification === classification)
          ) {
            return false;
          }
          if (typeof maxCost === "number" && typeof definition.cost === "number") {
            return definition.cost <= maxCost;
          }

          return true;
        });

        return candidates.length >= requiredCount;
      },
    );
  }

  if (effectType === "return-to-hand" || effectType === "banish") {
    const target =
      effectRecord.target && typeof effectRecord.target === "object"
        ? (effectRecord.target as Record<string, unknown>)
        : undefined;
    if (
      target?.selector === "self" ||
      (typeof effectRecord.target === "string" && SELF_TARGETS.has(effectRecord.target))
    ) {
      const zone = getProjectedCard(adapter.board, sourceCardId)?.zone;
      return zone === "play" || zone === "limbo";
    }
    // Any other target is not read here: the engine checks the choice.
    if (target?.selector !== "chosen") {
      return true;
    }

    // Legal when enough candidates are in play (CR 6.1.5.2).
    const requiredCount = resolveOrRequiredSelectionCount(target.count);
    const owner =
      target.owner === "you" || target.owner === "opponent" || target.owner === "any"
        ? target.owner
        : "any";
    const playerIds =
      owner === "you"
        ? [controllerId]
        : owner === "opponent"
          ? adapter.board.playerOrder.filter((playerId) => playerId !== controllerId)
          : adapter.board.playerOrder;
    const cardTypes = Array.isArray(target.cardTypes)
      ? target.cardTypes.filter((cardType): cardType is string => typeof cardType === "string")
      : [];
    const excludeSelf = target.excludeSelf === true;

    const candidates = playerIds
      .flatMap((playerId) => selectZoneCards(adapter.board, playerId, "play"))
      .filter((card) => !excludeSelf || String(card.id) !== sourceCardId)
      .filter((card) => {
        const definition = adapter.getDefinitionByInstanceId(card.id as CardInstanceId);
        return !!definition && (cardTypes.length === 0 || cardTypes.includes(definition.cardType));
      });

    return candidates.length >= requiredCount;
  }

  return true;
}

function getForcedChoiceIndex(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  effect: Effect | undefined;
  sourceCardId: CardInstanceId;
}): number | undefined {
  const { adapter, analysisPlayerId, effect, sourceCardId } = args;
  if (!effect || typeof effect !== "object") {
    return undefined;
  }

  const effectRecord = effect as EffectInspectionNode;
  if (effectRecord.type !== "or") {
    return undefined;
  }

  const options = Array.isArray(effectRecord.options)
    ? effectRecord.options
    : Array.isArray(effectRecord.choices)
      ? effectRecord.choices
      : [];
  if (options.length === 0) {
    return undefined;
  }

  const legalIndices = options.flatMap((option: Effect, index: number) =>
    isProjectedOrOptionLegal(adapter, option as Effect, analysisPlayerId, sourceCardId)
      ? [index]
      : [],
  );

  return legalIndices.length === 1 ? legalIndices[0] : undefined;
}

/** The cards and players a prompt offers to this player. */
function getPromptTargets(
  prompt: DeepReadonly<
    Extract<ResolutionSelectionContext, { kind: "target-selection" | "discard-choice" }>
  >,
): AutomatedActionTargetId[] {
  return [
    // A client can't choose a card it doesn't know, except ink, which it names by its slot.
    ...prompt.cardCandidateIds
      .filter((cardId) => !cardId.startsWith("hidden:") || cardId.startsWith("hidden:inkwell:"))
      .map((cardId) => String(cardId) as AutomatedActionTargetId),
    ...prompt.playerCandidateIds.map((playerId) => String(playerId) as AutomatedActionTargetId),
  ];
}

function buildTargetVariants(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  baseTargets?: readonly AutomatedActionTargetId[];
  selectionContext?: DeepReadonly<ResolutionSelectionContext>;
  diagnostics: AutomatedActionDiagnostic[];
  effect: Effect | undefined;
  excludedTargetId?: CardInstanceId;
  family: AutomatedActionCandidate["family"];
  sourceCardId: CardInstanceId;
  searchCaps: AutomatedActionSearchCaps;
}): { combinationsCapped: boolean; variants: AutomatedActionTargetId[][] } | null {
  const {
    adapter,
    analysisPlayerId,
    baseTargets,
    selectionContext,
    diagnostics,
    effect,
    excludedTargetId,
    family,
    sourceCardId,
    searchCaps,
  } = args;
  const uncapped = (variants: AutomatedActionTargetId[][]) => ({
    combinationsCapped: false,
    variants,
  });
  const combinationBudget = getTargetCombinationBudget(searchCaps);
  // While an opposing character must be chosen if able, other targets are illegal: a cap must
  // not cut it off (John Smith - Undaunted Protector).
  const countForced = (targets: AutomatedActionTargetId | readonly AutomatedActionTargetId[]) =>
    [targets].flat().filter((id) => {
      const card = getProjectedCard(adapter.board, id as CardInstanceId);
      return (
        card?.zone === "play" &&
        card.controllerId !== analysisPlayerId &&
        mustBeChosenForEffects(adapter.getDefinitionByInstanceId(id as CardInstanceId))
      );
    }).length;
  const byForcedTargets = (
    left: AutomatedActionTargetId | readonly AutomatedActionTargetId[],
    right: AutomatedActionTargetId | readonly AutomatedActionTargetId[],
  ) => countForced(right) - countForced(left);
  // These prompts ask for no card or player, whatever the effect chose before.
  if (
    selectionContext?.kind === "choice-selection" ||
    selectionContext?.kind === "scry-selection" ||
    selectionContext?.kind === "name-card-selection"
  ) {
    return uncapped([[]]);
  }
  if ((baseTargets?.length ?? 0) > 0) {
    return uncapped([[...(baseTargets ?? [])]]);
  }
  if (!effect) {
    return uncapped([[]]);
  }

  if (
    selectionContext?.kind === "target-selection" ||
    selectionContext?.kind === "discard-choice"
  ) {
    const offered = getPromptTargets(selectionContext);
    const costOf = (id: AutomatedActionTargetId) =>
      adapter.getDefinitionByInstanceId(id as CardInstanceId)?.cost ?? 0;
    // Only some ways to discard many cards are listed: those that keep the most expensive ones.
    const isBigDiscard =
      selectionContext.kind === "discard-choice" &&
      offered.length > searchCaps.targetPool &&
      selectionContext.minSelections >= searchCaps.targetPool;
    const rawPool = isBigDiscard
      ? offered.toSorted((left, right) => costOf(left) - costOf(right))
      : offered;
    const poolCap = getTargetPoolCap(searchCaps, selectionContext.minSelections);
    const priorityContext = buildTargetPriorityContext({
      adapter,
      analysisPlayerId,
    });
    const pool =
      !isBigDiscard && rawPool.length > searchCaps.targetPool
        ? prioritizeTargetIds({
            effect,
            family,
            priorityContext,
            sourceCardId,
            targets: rawPool,
          })
            .sort(byForcedTargets)
            .slice(0, poolCap)
        : rawPool;
    if (rawPool.length > poolCap) {
      diagnostics.push({
        kind: "overflow-skip",
        family,
        reason: "Target pool exceeded the search cap; keeping the highest-priority targets",
        cap: poolCap,
        actual: rawPool.length,
        sourceCardId,
      });
    }

    // Finding nothing is legal in a deck search, but never better than taking a card.
    const minSelections =
      effect.type === "search-deck" && pool.length > 0 ? 1 : selectionContext.minSelections;
    // Every combination of a capped pool is enumerated, so the search-cap diagnostic
    // below reports an exact count.
    const { combinations } = enumerateBoundedCombinations(
      pool,
      minSelections,
      Math.max(minSelections, selectionContext.maxSelections),
      pool.length > searchCaps.targetPool ? combinationBudget + 1 : Number.POSITIVE_INFINITY,
    );

    const prioritizedCombinations = prioritizeTargetVariants({
      effect,
      family,
      priorityContext,
      sourceCardId,
      targetVariants: combinations,
    });
    const combinationsCapped = prioritizedCombinations.length > combinationBudget;
    if (combinationsCapped) {
      prioritizedCombinations.sort(byForcedTargets);
      diagnostics.push({
        kind: "overflow-skip",
        family,
        reason:
          "Target combinations exceeded the search cap; keeping the highest-priority variants",
        cap: combinationBudget,
        actual: prioritizedCombinations.length,
        sourceCardId,
      });
    }
    const boundedCombinations = prioritizedCombinations.slice(0, combinationBudget);

    if (pool.length === 0 || boundedCombinations.length > 0) {
      return {
        combinationsCapped,
        variants: boundedCombinations.length > 0 ? boundedCombinations : [[]],
      };
    }
  }

  const readContext = buildReadContext(adapter, analysisPlayerId);
  const analysis = analyzeEffectTargets(
    effect,
    analysisPlayerId,
    readContext as unknown as Parameters<typeof analyzeEffectTargets>[2],
    sourceCardId,
  );
  if (!analysis.requiresExplicitSelection) {
    return uncapped([[]]);
  }

  // Whoever holds a card chooses it, unless a prompt offers it to this player.
  // The state is asked: the board has no entry for a card this player can't see.
  const { zones } = readContext.framework;
  const choosableCards = analysis.cardCandidates.filter(
    (cardId) =>
      !(
        String(zones.getCardZone(cardId)).startsWith("hand") &&
        zones.getCardOwner(cardId) !== analysisPlayerId
      ),
  );
  if (analysis.cardCandidates.length > 0 && choosableCards.length === 0) {
    return uncapped([[]]);
  }
  const rawPool = [
    ...choosableCards
      .filter((cardId) => cardId !== excludedTargetId)
      .map((cardId) => String(cardId) as AutomatedActionTargetId),
    ...analysis.playerCandidates.map((playerId) => String(playerId) as AutomatedActionTargetId),
  ];
  if (analysis.requiresExplicitSelection && rawPool.length === 0) {
    // For card play and ability activation, skip this candidate entirely — the AI should
    // not play a card or activate an ability when there are no valid targets. For bag/pending
    // resolution, an empty-target submission triggers the engine's auto-reject/fizzle path.
    if (family === "playCard" || family === "activateAbility") {
      return null;
    }
    return uncapped([[]]);
  }
  const poolCap = getTargetPoolCap(searchCaps, analysis.minSelections);
  const priorityContext = buildTargetPriorityContext({
    adapter,
    analysisPlayerId,
  });
  const pool =
    rawPool.length > searchCaps.targetPool
      ? prioritizeTargetIds({
          effect,
          family,
          priorityContext,
          sourceCardId,
          targets: rawPool,
        })
          .sort(byForcedTargets)
          .slice(0, poolCap)
      : rawPool;
  if (rawPool.length > poolCap) {
    diagnostics.push({
      kind: "overflow-skip",
      family,
      reason: "Target pool exceeded the search cap; keeping the highest-priority targets",
      cap: poolCap,
      actual: rawPool.length,
      sourceCardId,
    });
  }

  const minSelections = Math.max(
    analysis.minSelections,
    analysis.allowsDeferredResolutionWithoutInitialSelection ? 0 : 1,
  );
  // Every combination of a capped pool is enumerated, so the search-cap diagnostic
  // below reports an exact count.
  const { combinations } = enumerateBoundedCombinations(
    pool,
    minSelections,
    Math.max(minSelections, analysis.maxSelections),
    pool.length > searchCaps.targetPool ? combinationBudget + 1 : Number.POSITIVE_INFINITY,
  );
  const prioritizedCombinations = prioritizeTargetVariants({
    effect,
    family,
    priorityContext,
    sourceCardId,
    targetVariants: combinations,
  });
  const combinationsCapped = prioritizedCombinations.length > combinationBudget;
  if (combinationsCapped) {
    prioritizedCombinations.sort(byForcedTargets);
    diagnostics.push({
      kind: "overflow-skip",
      family,
      reason: "Target combinations exceeded the search cap; keeping the highest-priority variants",
      cap: combinationBudget,
      actual: prioritizedCombinations.length,
      sourceCardId,
    });
  }
  const boundedCombinations = prioritizedCombinations.slice(0, combinationBudget);

  // Pool has cards but fewer than minSelections (e.g. move-damage needs 2 targets but only 1 char exists).
  // Return [[]] so the parent optional-wrapping logic can generate a "decline" variant instead of producing
  // zero candidates and causing the AI to freeze.
  if (analysis.requiresExplicitSelection && boundedCombinations.length === 0) {
    return uncapped([[]]);
  }

  if (
    analysis.allowsDeferredResolutionWithoutInitialSelection &&
    !boundedCombinations.some((combination) => combination.length === 0)
  ) {
    boundedCombinations.unshift([]);
  }

  return { combinationsCapped, variants: boundedCombinations };
}

function effectTreeHasMoveDamage(node: unknown, depth = 0): boolean {
  if (!node || typeof node !== "object" || depth > 12) {
    return false;
  }
  if (Array.isArray(node)) {
    return node.some((entry) => effectTreeHasMoveDamage(entry, depth + 1));
  }
  const record = node as Record<string, unknown>;
  if (record.type === "move-damage") {
    return true;
  }
  return Object.values(record).some(
    (value) => typeof value === "object" && effectTreeHasMoveDamage(value, depth + 1),
  );
}

/**
 * A move-damage whose two ends are both chosen moves damage one way, and a
 * flat two-card answer names the source first. Each unordered pair becomes
 * the orders the card allows: both for two characters that may each be either
 * end ("from chosen character to chosen opposing character" with two opposing
 * characters), one for a character of yours and an opposing one. A pair no
 * order allows is dropped; when no pair is left the variants are kept as they
 * were, so the decision still has an answer.
 */
function orderDamageMoveTargetVariants(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  effect: Effect | undefined;
  sourceCardId: CardInstanceId;
  targetVariants: AutomatedActionTargetId[][];
}): AutomatedActionTargetId[][] {
  const { adapter, analysisPlayerId, effect, sourceCardId, targetVariants } = args;
  if (
    !effect ||
    !targetVariants.some((variant) => variant.length >= 2) ||
    !effectTreeHasMoveDamage(effect)
  ) {
    return targetVariants;
  }
  const readContext = buildReadContext(adapter, analysisPlayerId);
  const endpoints = analyzeEffectTargets(
    effect,
    analysisPlayerId,
    readContext as unknown as Parameters<typeof analyzeEffectTargets>[2],
    sourceCardId,
  ).damageMoveEndpoints;
  if (!endpoints) {
    return targetVariants;
  }
  const legal = (source: AutomatedActionTargetId, destination: AutomatedActionTargetId) =>
    isLegalDamageMove(endpoints, source as CardInstanceId, destination as CardInstanceId);
  const seen = new Set<string>();
  const ordered: AutomatedActionTargetId[][] = [];
  let pairs = 0;
  for (const variant of targetVariants) {
    if (variant.length < 2) {
      ordered.push(variant);
      continue;
    }
    const before = variant.slice(0, -2);
    const [first, second] = variant.slice(-2) as [AutomatedActionTargetId, AutomatedActionTargetId];
    for (const [source, destination] of [
      [first, second],
      [second, first],
    ] as const) {
      const key = [...before, source, destination].join(">");
      if (!legal(source, destination) || seen.has(key)) {
        continue;
      }
      seen.add(key);
      ordered.push([...before, source, destination]);
      pairs += 1;
    }
  }
  return pairs > 0 ? ordered : targetVariants;
}

function expandOrderedTargetVariants(args: {
  analysisPlayerId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  effectId?: string;
  family: AutomatedActionCandidate["family"];
  bagId?: string;
  combinationsCapped: boolean;
  searchCaps: AutomatedActionSearchCaps;
  sourceCardId: CardInstanceId;
  targetVariants: AutomatedActionTargetId[][];
}): { count: number; variants: AutomatedActionTargetId[][] } {
  const {
    adapter,
    analysisPlayerId,
    diagnostics,
    effectId,
    family,
    bagId,
    combinationsCapped,
    searchCaps,
    sourceCardId,
    targetVariants,
  } = args;
  const orderedVariants: AutomatedActionTargetId[][] = [];
  const priorityContext = buildTargetPriorityContext({
    adapter,
    analysisPlayerId,
  });
  // Room for at least one ordering of every combination: more combinations than
  // the per-family cap come from the larger combination budget, and each still
  // gets its first ordering. At most getTargetCombinationBudget (+1 deferred empty).
  const cap = Math.max(searchCaps.targetCombinationsPerFamily, targetVariants.length);

  // Every ordering of one combination in priority order, produced on demand.
  function* orderingsOf(
    remaining: readonly AutomatedActionTargetId[],
    current: AutomatedActionTargetId[],
  ): Generator<AutomatedActionTargetId[]> {
    if (remaining.length === 0) {
      yield current;
      return;
    }

    const prioritizedRemaining = prioritizeTargetIds({
      family,
      priorityContext,
      sourceCardId,
      targets: remaining,
    });

    for (const next of prioritizedRemaining) {
      if (!next) {
        continue;
      }

      const nextRemaining = remaining.filter(
        (targetId) => targetId !== next,
      ) as AutomatedActionTargetId[];
      yield* orderingsOf(nextRemaining, [...current, next]);
    }
  }

  const orderingCount = targetVariants.reduce(
    (total, variant) => Math.min(COUNT_SATURATED, total + countOrderings(variant.length)),
    0,
  );
  const orderingStreams = targetVariants.map((variant) =>
    variant.length <= 1 ? [[...variant]].values() : orderingsOf(variant, []),
  );

  if (orderingCount <= cap) {
    for (const stream of orderingStreams) {
      for (const ordering of stream) {
        orderedVariants.push(ordering);
      }
    }
    return { count: orderingCount, variants: orderedVariants };
  }

  // Past the cap, keep a bounded share of the orderings instead of none, and
  // spread it over the combinations: one ordering of each combination before a
  // second ordering of any. Filling the cap with the first combination's
  // orderings leaves the bot with no answer when that combination is invalid.
  diagnostics.push({
    kind: "overflow-skip",
    family,
    // When buildTargetVariants cut the combinations to its budget, the dropped
    // combinations' orderings are not counted.
    reason: noteLowerBound(
      "Ordered target permutations exceed the configured automation search cap; keeping the first permutations of each combination in turn",
      orderingCount,
      combinationsCapped,
    ),
    cap,
    actual: orderingCount,
    sourceCardId,
    bagId,
    effectId,
  });

  let active = orderingStreams;
  while (active.length > 0 && orderedVariants.length < cap) {
    const stillActive: typeof orderingStreams = [];
    for (const stream of active) {
      if (orderedVariants.length >= cap) {
        break;
      }
      const step = stream.next();
      if (step.done) {
        continue;
      }
      orderedVariants.push(step.value);
      stillActive.push(stream);
    }
    active = stillActive;
  }

  return { count: orderingCount, variants: orderedVariants };
}

/**
 * "Choose one" picks a mode first, and only that mode's targets matter. Planning the whole
 * effect would add up the targets of every mode.
 */
function buildModeVariants(
  args: Parameters<typeof buildResolutionVariants>[0],
): AutomatedActionResolutionVariant[] | null {
  const chooseOne = args.effect as
    | { options?: Effect[]; choices?: Effect[]; chooser?: unknown }
    | undefined;
  const modes = chooseOne?.options ?? chooseOne?.choices;
  if (
    (args.effect?.type !== "or" && args.effect?.type !== "choice") ||
    !modes ||
    (chooseOne?.chooser !== undefined && chooseOne.chooser !== "CONTROLLER") ||
    typeof args.baseResolutionInput?.choiceIndex === "number" ||
    modes.length > args.searchCaps.choiceIndices ||
    modes.some((mode) => inspectImmediateResolutionShape(mode).choiceCount > 0)
  ) {
    return buildResolutionVariants(args);
  }
  const variants = modes.flatMap((effect, choiceIndex) =>
    (buildResolutionVariants({ ...args, effect }) ?? []).map((variant) => ({
      ...variant,
      choiceIndex,
    })),
  );
  if (variants.length > 0) {
    return variants;
  }
  // A trigger must be answered, also when no mode can do anything.
  return args.family === "resolveBag" ? buildResolutionVariants(args) : null;
}

/**
 * Adds the legal answers. Cards may only come along when this player is asked for them right
 * away, so an answer that is refused with all of them is tried without: the engine asks later.
 */
function addVariantCandidates(
  args: {
    actorId: PlayerId;
    adapter: AutomatedActionPlannerAdapter;
    diagnostics: AutomatedActionDiagnostic[];
    candidates: AutomatedActionCandidate[];
  },
  effect: Effect | undefined,
  variants: readonly AutomatedActionResolutionVariant[],
  toCandidate: (variant: AutomatedActionResolutionVariant) => AutomatedActionCandidate,
): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  const refused = new Map<string, AutomatedActionResolutionVariant>();
  const accepted = new Set<string>();
  for (const variant of variants) {
    const answer = `${variant.choiceIndex}:${variant.resolveOptional}`;
    const before = candidates.length;
    addValidatedCandidate(adapter, diagnostics, actorId, candidates, toCandidate(variant));
    if (candidates.length > before) {
      accepted.add(answer);
    } else if (variant.targets?.length) {
      refused.set(answer, { ...variant, targets: undefined });
    }
  }
  if (isOnlyAnOptionalFreePlay(effect)) {
    return;
  }
  for (const [answer, variant] of refused) {
    if (!accepted.has(answer)) {
      addValidatedCandidate(adapter, diagnostics, actorId, candidates, toCandidate(variant));
    }
  }
}

function buildResolutionVariants(args: {
  adapter: AutomatedActionPlannerAdapter;
  analysisPlayerId: PlayerId;
  bagId?: string;
  baseResolutionInput?: BagOrPendingEntry["baseResolutionInput"];
  diagnostics: AutomatedActionDiagnostic[];
  effect: Effect | undefined;
  effectId?: string;
  /** A card that can't be chosen, such as one banished to pay for the ability. */
  excludedTargetId?: CardInstanceId;
  family: AutomatedActionCandidate["family"];
  pendingKind?: PendingActionEffect["kind"];
  searchCaps: AutomatedActionSearchCaps;
  sourceCardId: CardInstanceId;
}): AutomatedActionResolutionVariant[] | null {
  const {
    adapter,
    analysisPlayerId,
    bagId,
    baseResolutionInput,
    diagnostics,
    effect,
    effectId,
    excludedTargetId,
    family,
    pendingKind,
    searchCaps,
    sourceCardId,
  } = args;
  if (!effect) {
    return [{}];
  }

  // Plan only the current decision surface. Nested mays become later bag/pending
  // residuals after the engine peels the outer decision.
  const shape = inspectImmediateResolutionShape(effect);
  const planningEffect = getImmediatePlanningEffect(effect) ?? effect;
  const namedCardValues =
    typeof baseResolutionInput?.namedCard === "string" &&
    baseResolutionInput.namedCard.trim().length > 0
      ? [baseResolutionInput.namedCard.trim()]
      : pendingKind === "name-card-selection"
        ? buildNamedCardCandidates({
            adapter,
            analysisPlayerId,
            searchCaps,
          })
        : [undefined];
  if (
    shape.requiresNamedCard &&
    pendingKind === "name-card-selection" &&
    namedCardValues.length === 0
  ) {
    diagnostics.push({
      kind: "unsupported-shape",
      family,
      reason: "Name-a-card resolutions are outside the v1 automation support matrix",
      sourceCardId,
      bagId,
      effectId,
    });
    return null;
  }
  const rawScryEffect = findAutomatableScryEffect(planningEffect);
  // When the scry targets a non-controller player's deck (e.g. target: "EACH_OPPONENT")
  // or is chosen by a non-controller player (e.g. chooser: "OPPONENT"), the engine will
  // create a pending effect for that player. The planner must not pre-plan destinations
  // during bag/play enumeration: it would read the wrong deck and bypass the pending
  // effect for the opponent.
  //
  // However, when the family is "resolveEffect", the delegation has already happened:
  // the engine created a pending effect for the opponent, and the opponent's planner is
  // now resolving it. In that case, the scry destinations should be planned normally
  // from the opponent's perspective (analysisPlayerId is already set to the opponent).
  const scryDelegatesToOtherPlayer =
    rawScryEffect != null &&
    family !== "resolveEffect" &&
    scryEffectDelegatesToOtherPlayer(rawScryEffect);
  // Plan destinations only at the look itself. Before that the cards are unseen:
  // the actor accepts or plays first, then places what was shown.
  const scryEffect =
    pendingKind === "scry-selection" && !scryDelegatesToOtherPlayer ? rawScryEffect : undefined;
  if (shape.requiresDestinations && !rawScryEffect) {
    diagnostics.push({
      kind: "unsupported-shape",
      family,
      reason: "Ordered destination selection is outside the v1 automation support matrix",
      sourceCardId,
      bagId,
      effectId,
    });
    return null;
  }
  if (shape.usesAmountSelection) {
    diagnostics.push({
      kind: "unsupported-shape",
      family,
      reason: "Amount selection is outside the v1 automation support matrix",
      sourceCardId,
      bagId,
      effectId,
    });
    return null;
  }
  // Nested mays peel as sequential residuals. Nested choice/or under a choice
  // option is marked choiceCount > 1 (same choiceIndex is reused into the arm).
  if (shape.choiceCount > 1 || shape.optionalCount > 1) {
    diagnostics.push({
      kind: "unsupported-shape",
      family,
      reason: "Nested branching exceeds the v1 automation support matrix",
      sourceCardId,
      bagId,
      effectId,
    });
    return null;
  }

  const targetPlan = buildTargetVariants({
    adapter,
    analysisPlayerId,
    baseTargets: baseResolutionInput?.targets,
    selectionContext: baseResolutionInput?.selectionContext,
    diagnostics,
    // The chosen mode asks for its own targets afterwards.
    effect: pendingKind === "choice-selection" ? undefined : planningEffect,
    excludedTargetId,
    family,
    sourceCardId,
    searchCaps,
  });
  if (!targetPlan) {
    return null;
  }
  const { combinationsCapped, variants: targetVariants } = targetPlan;
  const orderedTargetPlan = shape.requiresOrderedTargets
    ? expandOrderedTargetVariants({
        adapter,
        analysisPlayerId,
        diagnostics,
        effectId,
        family,
        bagId,
        combinationsCapped,
        searchCaps,
        sourceCardId,
        targetVariants,
      })
    : { count: targetVariants.length, variants: targetVariants };
  const orderedTargetVariants = orderedTargetPlan.variants;
  const damageMoveTargetVariants = orderDamageMoveTargetVariants({
    adapter,
    analysisPlayerId,
    effect: planningEffect,
    sourceCardId,
    targetVariants: orderedTargetVariants,
  });

  const forcedChoiceIndex =
    typeof baseResolutionInput?.choiceIndex === "number"
      ? undefined
      : getForcedChoiceIndex({
          adapter,
          analysisPlayerId,
          effect: planningEffect,
          sourceCardId,
        });

  const choiceValues =
    typeof baseResolutionInput?.choiceIndex === "number"
      ? [baseResolutionInput.choiceIndex]
      : typeof forcedChoiceIndex === "number"
        ? [forcedChoiceIndex]
        : pendingKind === "choice-selection" || shape.choiceCount > 0
          ? (() => {
              // An open prompt says which options are legal; only those are worth a search.
              const prompt = baseResolutionInput?.selectionContext;
              const legalIndexes =
                prompt?.kind === "choice-selection"
                  ? prompt.options.filter(({ legal }) => legal).map(({ index }) => index)
                  : [];
              const optionCount = legalIndexes.length || (shape.choiceOptionCount ?? 0);
              if (optionCount > searchCaps.choiceIndices) {
                diagnostics.push({
                  kind: "overflow-skip",
                  family,
                  reason: "Choice branches exceed the configured automation search cap",
                  cap: searchCaps.choiceIndices,
                  actual: optionCount,
                  sourceCardId,
                  bagId,
                  effectId,
                });
                return null;
              }

              return legalIndexes.length > 0
                ? legalIndexes
                : Array.from({ length: optionCount }, (_, index) => index);
            })()
          : [undefined];
  if (!choiceValues) {
    return null;
  }

  const optionalValues =
    typeof baseResolutionInput?.resolveOptional === "boolean"
      ? [baseResolutionInput.resolveOptional]
      : pendingKind === "optional-selection" || shape.optionalCount > 0
        ? [false, true]
        : [undefined];

  // The product is bounded by construction: at most the target variants (the
  // per-family cap, or every kept combination when there are more, up to
  // getTargetCombinationBudget) times every other group. Reserving the optional
  // branch's room here keeps a may-effect's decline (and accept) alive when the
  // target variants fill the cap. This bounds validateCandidate calls per entry.
  const resolutionCap =
    Math.max(searchCaps.targetCombinationsPerFamily, orderedTargetVariants.length) *
    Math.max(1, choiceValues.length) *
    Math.max(1, namedCardValues.length) *
    Math.max(1, optionalValues.length);
  const groups = cartesianProduct<ResolutionVariantPart>(
    [
      damageMoveTargetVariants.map((targets) => ({ targets })),
      choiceValues.map((choiceIndex) => ({ choiceIndex })),
      namedCardValues.map((namedCard) => ({ namedCard })),
      optionalValues.map((resolveOptional) => ({ resolveOptional })),
    ],
    resolutionCap,
  );
  const resolutionCount = [choiceValues, namedCardValues, optionalValues].reduce(
    (total, group) => saturatingMultiply(total, group.length),
    // Damage-move pairing can add the reverse direction of a pair.
    Math.max(orderedTargetPlan.count, damageMoveTargetVariants.length),
  );
  // Damage-move pairing only expanded the variants that were kept; the counted
  // variants past them may have a legal reverse direction too, so the count above
  // is then a lower bound.
  const damageMovePairsUncounted =
    damageMoveTargetVariants !== orderedTargetVariants &&
    orderedTargetPlan.count > orderedTargetVariants.length;
  if (groups.overflow && resolutionCount > 0) {
    diagnostics.push({
      kind: "overflow-skip",
      family,
      // When buildTargetVariants cut the combinations to its budget, the dropped
      // ones are not counted.
      reason: noteLowerBound(
        "Resolution variants exceeded the search cap; keeping the first combinations",
        resolutionCount,
        combinationsCapped || damageMovePairsUncounted,
      ),
      cap: resolutionCap,
      actual: resolutionCount,
      sourceCardId,
      bagId,
      effectId,
    });
  }

  const plannedScryDestinations =
    scryEffect &&
    buildScryDestinations({
      adapter,
      analysisPlayerId,
      baseResolutionInput,
      scryEffect,
    });
  if (scryEffect && !plannedScryDestinations) {
    diagnostics.push({
      kind: "unsupported-shape",
      family,
      reason: "Scry destinations could not be resolved within the automation support matrix",
      sourceCardId,
      bagId,
      effectId,
    });
    return null;
  }

  const variants = groups.values
    .map((group) =>
      group.reduce<AutomatedActionResolutionVariant>(
        (current, next) => ({
          ...current,
          ...(next.choiceIndex !== undefined ? { choiceIndex: next.choiceIndex } : {}),
          ...(typeof next.namedCard === "string" ? { namedCard: next.namedCard } : {}),
          ...(typeof next.resolveOptional === "boolean"
            ? { resolveOptional: next.resolveOptional }
            : {}),
          ...(next.targets && next.targets.length > 0 ? { targets: next.targets } : {}),
        }),
        {},
      ),
    )
    .map((variant) =>
      plannedScryDestinations && variant.resolveOptional !== false
        ? {
            ...variant,
            destinations: plannedScryDestinations.map((destination) => ({
              zone: destination.zone,
              cards: [...destination.cards],
            })),
          }
        : variant,
    );

  // Declining a "you may" chooses nothing, so every declined variant is the same
  // answer whatever its targets: keep one. A may whose chooser is itself a chosen
  // player still needs that player among the targets.
  const effectRecord = effect as { type?: unknown; chooser?: unknown };
  if (effectRecord.type !== "optional" || isChosenPlayerTarget(effectRecord.chooser)) {
    return variants;
  }
  let hasDecline = false;
  return variants.flatMap((variant) => {
    if (variant.resolveOptional !== false) {
      return [variant];
    }
    if (hasDecline) {
      return [];
    }
    hasDecline = true;
    const { targets: _targets, ...decline } = variant;
    return [decline];
  });
}

function extractBagEntry(entry: DeepReadonly<BagEffectEntry>): BagOrPendingEntry {
  return {
    baseResolutionInput: {
      choiceIndex: entry.resolutionInput.choiceIndex,
      destinations: Array.isArray(entry.resolutionInput.destinations)
        ? entry.resolutionInput.destinations.map((destination) => ({
            zone: destination.zone,
            cards: Array.isArray(destination.cards)
              ? destination.cards.map((cardId: CardInstanceId) => String(cardId) as CardInstanceId)
              : [String(destination.cards) as CardInstanceId],
          }))
        : undefined,
      eventSnapshot: entry.resolutionInput.eventSnapshot,
      namedCard: entry.resolutionInput.namedCard,
      resolveOptional: entry.resolutionInput.resolveOptional,
      targets: Array.isArray(entry.resolutionInput.targets)
        ? [...entry.resolutionInput.targets]
        : typeof entry.resolutionInput.targets === "string"
          ? [entry.resolutionInput.targets]
          : undefined,
    },
    effect: entry.effect as Effect | undefined,
    sourceCardId: entry.sourceId,
  };
}

function extractPendingEntry(entry: DeepReadonly<PendingActionEffect>): BagOrPendingEntry {
  return {
    baseResolutionInput: {
      choiceIndex: entry.resolutionInput.choiceIndex,
      destinations: Array.isArray(entry.resolutionInput.destinations)
        ? entry.resolutionInput.destinations.map((destination) => ({
            zone: destination.zone,
            cards: Array.isArray(destination.cards)
              ? destination.cards.map((cardId: CardInstanceId) => String(cardId) as CardInstanceId)
              : [String(destination.cards) as CardInstanceId],
          }))
        : undefined,
      eventSnapshot: entry.resolutionInput.eventSnapshot,
      namedCard: entry.resolutionInput.namedCard,
      resolveOptional: entry.resolutionInput.resolveOptional,
      selectionContext: entry.selectionContext,
      targets: Array.isArray(entry.resolutionInput.targets)
        ? [...entry.resolutionInput.targets]
        : typeof entry.resolutionInput.targets === "string"
          ? [entry.resolutionInput.targets]
          : undefined,
    },
    effect: entry.effect as Effect | undefined,
    sourceCardId: entry.sourceCardId,
  };
}

/**
 * The engine can leave targets in a bag or pending entry that this chooser can
 * no longer submit: another player's choice carried into the next player's
 * discard, a partial selection, or the trigger's event card. Plan with them
 * first; when no variant built on them is legal, plan the choice afresh so the
 * bot still has an answer.
 */
function getBaseResolutionInputAttempts(
  entry: BagOrPendingEntry,
): BagOrPendingEntry["baseResolutionInput"][] {
  const base = entry.baseResolutionInput;
  return (base.targets?.length ?? 0) > 0 ? [base, { ...base, targets: undefined }] : [base];
}

/**
 * Runs the attempts until one finds an answer. A lone "no" is not enough: the leftover targets
 * may be what made every "yes" illegal (Antonio Madrigal - Friend to All keeps the song that
 * triggered him). It is kept only when the next attempt finds nothing at all.
 */
function runResolutionAttempts(
  entry: BagOrPendingEntry,
  candidates: AutomatedActionCandidate[],
  attempt: (baseResolutionInput: BagOrPendingEntry["baseResolutionInput"]) => void,
): void {
  const countBefore = candidates.length;
  let declines: AutomatedActionCandidate[] = [];
  for (const baseResolutionInput of getBaseResolutionInputAttempts(entry)) {
    const found = candidates.slice(countBefore);
    if (
      found.some(
        (candidate) => !("resolveOptional" in candidate) || candidate.resolveOptional !== false,
      )
    ) {
      return;
    }
    if (found.length > 0) {
      declines = found;
      candidates.length = countBefore;
    }
    attempt(baseResolutionInput);
  }
  if (candidates.length === countBefore) {
    candidates.push(...declines);
  }
}

function getActorCharactersInPlay(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): CardInstanceId[] {
  return stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "play").filter((cardId) => {
      const definition = adapter.getDefinitionByInstanceId(cardId);
      return definition?.cardType === "character";
    }),
  );
}

function getActorLocationsInPlay(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): CardInstanceId[] {
  return stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "play").filter((cardId) => {
      const definition = adapter.getDefinitionByInstanceId(cardId);
      return definition?.cardType === "location";
    }),
  );
}

function enumerateChooseWhoGoesFirstCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  if (!isMoveAvailable(adapter, "chooseWhoGoesFirst")) {
    return;
  }
  if (adapter.board.choosingFirstPlayer !== actorId) {
    return;
  }

  for (const playerId of adapter.board.playerOrder) {
    addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
      family: "chooseWhoGoesFirst",
      firstPlayerId: playerId,
    });
  }
}

function enumerateAlterHandCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  if (!isMoveAvailable(adapter, "alterHand")) {
    return;
  }
  if (!adapter.board.pendingMulligan.includes(actorId)) {
    return;
  }

  const hand = stableSortIds(adapter.board, getPlayerZoneCardIds(adapter.board, actorId, "hand"));
  const handWithDefinitions = hand.map((cardId) => ({
    cardId,
    cost: getPrintedCost(adapter.board, cardId),
    inkable: getProjectedCard(adapter.board, cardId)?.canBePutInInkwell === true,
  }));

  const structuralMulligan = new Set<CardInstanceId>(
    handWithDefinitions
      .filter((entry) => !entry.inkable || entry.cost >= 5)
      .map((entry) => entry.cardId),
  );
  const preferredKeepers = [...handWithDefinitions].sort((left, right) => {
    if (left.inkable !== right.inkable) {
      return left.inkable ? -1 : 1;
    }
    if (left.cost <= 2 !== right.cost <= 2) {
      return left.cost <= 2 ? -1 : 1;
    }
    if (left.cost !== right.cost) {
      return left.cost - right.cost;
    }
    return compareCardIds(adapter.board, left.cardId, right.cardId);
  });

  for (const keeper of preferredKeepers) {
    if (hand.length - structuralMulligan.size >= 2 || structuralMulligan.size === 0) {
      break;
    }
    if (!structuralMulligan.has(keeper.cardId)) {
      continue;
    }
    structuralMulligan.delete(keeper.cardId);
  }

  const candidateMap = new Map<string, AutomatedActionCandidate>();
  const candidateList: Extract<AutomatedActionCandidate, { family: "alterHand" }>[] = [
    {
      family: "alterHand",
      cardsToMulligan: [],
      plan: "keep-all",
    },
    {
      family: "alterHand",
      cardsToMulligan: stableSortIds(adapter.board, [...structuralMulligan]),
      plan: "structural-mulligan",
    },
    {
      family: "alterHand",
      cardsToMulligan: [...hand],
      plan: "full-mulligan",
    },
  ];

  for (const candidate of candidateList) {
    const key = candidate.cardsToMulligan.join(",");
    if (!candidateMap.has(key)) {
      candidateMap.set(key, candidate);
    }
  }

  for (const candidate of candidateMap.values()) {
    addValidatedCandidate(adapter, diagnostics, actorId, candidates, candidate);
  }
}

function getBagEntriesForActor(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): readonly DeepReadonly<BagEffectEntry>[] {
  if (adapter.authoritativeHints) {
    return adapter.authoritativeHints.bagItems.filter((entry) => entry.controllerId === actorId);
  }

  return adapter.board.bagEffects
    .filter((entry) => entry.controllerId === actorId)
    .map((entry) => entry.payload as DeepReadonly<BagEffectEntry>);
}

function enumerateResolveBagCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
  searchCaps: AutomatedActionSearchCaps;
}): void {
  const { actorId, adapter, diagnostics, candidates, searchCaps } = args;
  if (!isMoveAvailable(adapter, "resolveBag")) {
    return;
  }

  const bagEntries = getBagEntriesForActor(adapter, actorId);
  if (bagEntries.length === 0) {
    return;
  }

  for (const bagEntry of bagEntries) {
    const extracted = extractBagEntry(bagEntry);
    runResolutionAttempts(extracted, candidates, (baseResolutionInput) => {
      const variants = buildModeVariants({
        adapter,
        analysisPlayerId: bagEntry.controllerId,
        bagId: bagEntry.id,
        baseResolutionInput,
        diagnostics,
        effect: extracted.effect,
        family: "resolveBag",
        searchCaps,
        sourceCardId: extracted.sourceCardId,
      });
      if (!variants) {
        return;
      }

      addVariantCandidates(args, extracted.effect, variants, (variant) => ({
        family: "resolveBag",
        bagId: bagEntry.id,
        ...(typeof variant.choiceIndex === "number" ? { choiceIndex: variant.choiceIndex } : {}),
        ...(variant.destinations ? { destinations: variant.destinations } : {}),
        ...(typeof variant.namedCard === "string" ? { namedCard: variant.namedCard } : {}),
        ...(typeof variant.resolveOptional === "boolean"
          ? { resolveOptional: variant.resolveOptional }
          : {}),
        ...(variant.targets && variant.targets.length > 0 ? { targets: variant.targets } : {}),
      }));
    });
  }
}

/** The most answers the last-resort search asks the rules about. */
const LAST_RESORT_ATTEMPTS = 3000;

/**
 * A player must be able to answer every prompt. When none of the planned answers is legal, this
 * asks the rules about the cards the prompt offers, past the search caps, and then about a "no".
 */
function addLastResortAnswers(
  args: Parameters<typeof enumerateResolveEffectCandidates>[0],
  { baseResolutionInput, effect }: BagOrPendingEntry,
  toCandidate: (variant: AutomatedActionResolutionVariant) => AutomatedActionCandidate,
): void {
  const { actorId, adapter, candidates, searchCaps } = args;
  const prompt = baseResolutionInput.selectionContext;
  const accept = (variant: AutomatedActionResolutionVariant) => {
    const candidate = toCandidate(variant);
    const isLegal = adapter.validateCandidate(actorId, candidate).valid;
    if (isLegal) candidates.push(candidate);
    return isLegal;
  };
  if (prompt?.kind === "target-selection" || prompt?.kind === "discard-choice") {
    const damageOn = (id: AutomatedActionTargetId) =>
      getProjectedCard(adapter.board, id as CardInstanceId)?.damage ?? 0;
    const movesDamage = effectTreeHasMoveDamage(effect);
    const offered = getPromptTargets(prompt);
    const pool = movesDamage
      ? offered.toSorted((left, right) => damageOn(right) - damageOn(left))
      : offered;
    const size = Math.max(1, prompt.minSelections);
    // The order counts when each card has a part of its own, such as from and to.
    const answers =
      size === 2
        ? pool.flatMap((first) =>
            pool.filter((second) => second !== first).map((second) => [first, second]),
          )
        : enumerateBoundedCombinations(pool, size, size, LAST_RESORT_ATTEMPTS).combinations;
    let found = 0;
    for (const targets of answers.slice(0, LAST_RESORT_ATTEMPTS)) {
      // Moving damage from an undamaged character is legal and does nothing: only without a better answer.
      if (found > 0 && movesDamage && damageOn(targets[0]!) === 0) break;
      if (accept({ targets })) found += 1;
      if (found >= searchCaps.targetCombinationsPerFamily) break;
    }
    if (found > 0) return;
  }
  accept({ resolveOptional: false });
}

function getPendingEffectsForActor(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): readonly DeepReadonly<PendingActionEffect>[] {
  const pendingEffects =
    adapter.authoritativeHints?.pendingEffects ?? adapter.state.G.pendingEffects;
  const pendingChoice = adapter.state.ctx.priority.pendingChoice;

  if (pendingChoice?.type === "action-effect") {
    // Find the pending effect where THIS actor is the chooser (regardless of who triggered the
    // effect). This handles "OPPONENT" chooser effects (e.g. Hades) where pendingChoice.playerID
    // is the controller (P1) but the chooser is the opponent (P2).
    const matchingEffect = pendingEffects.find(
      (entry) => entry.id === pendingChoice.requestID && entry.chooserId === actorId,
    );
    return matchingEffect ? [matchingEffect] : [];
  }

  return pendingEffects.filter((entry) => entry.chooserId === actorId);
}

function enumerateResolveEffectCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
  searchCaps: AutomatedActionSearchCaps;
}): void {
  const { actorId, adapter, diagnostics, candidates, searchCaps } = args;
  if (!isMoveAvailable(adapter, "resolveEffect")) {
    return;
  }

  const pendingEffects = getPendingEffectsForActor(adapter, actorId);
  if (pendingEffects.length === 0) {
    return;
  }

  for (const pendingEffect of pendingEffects) {
    const extracted = extractPendingEntry(pendingEffect);
    const countBefore = candidates.length;
    const toCandidate = (variant: AutomatedActionResolutionVariant): AutomatedActionCandidate => ({
      family: "resolveEffect",
      effectId: pendingEffect.id,
      ...(typeof variant.choiceIndex === "number" ? { choiceIndex: variant.choiceIndex } : {}),
      ...(variant.destinations ? { destinations: variant.destinations } : {}),
      ...(typeof variant.namedCard === "string" ? { namedCard: variant.namedCard } : {}),
      ...(typeof variant.resolveOptional === "boolean"
        ? { resolveOptional: variant.resolveOptional }
        : {}),
      ...(variant.targets && variant.targets.length > 0 ? { targets: variant.targets } : {}),
    });
    runResolutionAttempts(extracted, candidates, (baseResolutionInput) => {
      const variants = buildResolutionVariants({
        adapter,
        analysisPlayerId:
          pendingEffect.kind === "name-card-selection" ? actorId : pendingEffect.controllerId,
        baseResolutionInput,
        diagnostics,
        effect: extracted.effect,
        effectId: pendingEffect.id,
        family: "resolveEffect",
        pendingKind: pendingEffect.kind,
        searchCaps,
        sourceCardId: extracted.sourceCardId,
      });
      if (!variants) {
        return;
      }

      addVariantCandidates(args, extracted.effect, variants, toCandidate);
    });
    if (candidates.length === countBefore) {
      addLastResortAnswers(args, extracted, toCandidate);
    }
  }
}

function enumeratePutInkCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  if (!isMoveAvailable(adapter, "putCardIntoInkwell")) {
    return;
  }

  for (const cardId of stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "hand").filter(
      (candidateId) => getProjectedCard(adapter.board, candidateId)?.canBePutInInkwell === true,
    ),
  )) {
    addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
      family: "putCardIntoInkwell",
      cardId,
    });
  }
}

function enumeratePlayCostModes(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  cardDef: LorcanaCardDefinition;
  cardId: CardInstanceId;
  searchCaps: AutomatedActionSearchCaps;
  diagnostics: AutomatedActionDiagnostic[];
  standardCostReductionTolerance: number;
}): PlayCardCostInput[] {
  const {
    actorId,
    adapter,
    cardDef,
    cardId,
    searchCaps,
    diagnostics,
    standardCostReductionTolerance,
  } = args;
  // The projection computes playCost without `playMethod`, so it will not
  // reflect standard-only cost reducers. Use the actual applicable reduction
  // amount as tolerance so large reducers are still sent to engine validation.
  // The `free` validation path uses `playMethod: undefined`, so the projected
  // playCost is exact for that check; emit `free` only when the projection says
  // the cost is already zero.
  const projectedPlayCost = getProjectedCard(adapter.board, cardId)?.playCost ?? cardDef.cost;
  const availableInk = getAvailableInkForPlayer(adapter.board, actorId);
  const costModes: PlayCardCostInput[] = [];
  const heldInkDrops = adapter.board.players[actorId]?.inkDrops ?? 0;
  if (projectedPlayCost <= availableInk + heldInkDrops + standardCostReductionTolerance) {
    costModes.push("standard");
  }
  if (projectedPlayCost === 0) {
    costModes.push("free");
  }
  const readContext = buildReadContext(adapter, actorId);
  const readyCharacters = getActorCharactersInPlay(adapter, actorId).filter((characterId) => {
    const meta = readContext.cards.require(characterId).meta;
    return isReadyAndNotDrying(meta);
  });

  // Exerted and drying characters, and items, can be shifted onto as well.
  const getShiftCandidates = (rules: ReturnType<typeof getShiftRules>): CardInstanceId[] =>
    stableSortIds(
      adapter.board,
      resolveShiftTargetCandidates(
        rules,
        getControlledShiftTargetsInPlay(
          getPlayerZoneCardIds(adapter.board, actorId, "play"),
          rules,
          (candidateId) => adapter.getDefinitionByInstanceId(candidateId as CardInstanceId),
        ),
        (candidateId) => adapter.getDefinitionByInstanceId(candidateId),
      ),
    );

  const shiftRules = getShiftRules(cardDef);
  if (shiftRules?.unsupportedReason) {
    diagnostics.push({
      kind: "unsupported-shape",
      family: "playCard",
      reason: shiftRules.unsupportedReason,
      sourceCardId: cardId,
    });
  } else if (shiftRules) {
    // Evil Incarnate may pay with 5 characters from the discard instead of ink.
    // The cheapest go: the bot gives up as little as it can.
    const deckBottomTargets = hasPutFiveCharactersOnDeckBottomShiftCost(cardDef as LorcanaCard)
      ? getPlayerZoneCardIds(adapter.board, actorId, "discard")
          .map((id) => ({ id, definition: adapter.getDefinitionByInstanceId(id) }))
          .filter(({ id, definition }) => id !== cardId && definition?.cardType === "character")
          .toSorted(
            (left, right) =>
              (left.definition?.cost ?? 0) - (right.definition?.cost ?? 0) ||
              left.id.localeCompare(right.id),
          )
          .slice(0, 5)
          .map(({ id }) => id)
      : [];
    // Duo Shift: every group of characters; the engine checks which names it has.
    const { multiShift } = shiftRules;
    const targetGroups = multiShift
      ? enumerateBoundedCombinations(
          getShiftCandidates(shiftRules),
          multiShift.minTargets,
          multiShift.maxTargets,
          searchCaps.targetCombinationsPerFamily,
        ).combinations
      : [];
    for (const [shiftTarget, ...additionalShiftTargets] of targetGroups) {
      costModes.push({ cost: "shift", shiftTarget: shiftTarget!, additionalShiftTargets });
    }
    for (const shiftTarget of multiShift ? [] : getShiftCandidates(shiftRules)) {
      costModes.push({ cost: "shift", shiftTarget });
      if (deckBottomTargets.length === 5) {
        costModes.push({ cost: "shift", shiftTarget, deckBottomTargets });
      }
    }
  }

  // Shift granted in hand by gain-shift (Mickey Mouse Coconut): an extra option.
  const grantedShiftInk = getGrantedShiftInkCost({
    registry: getOrBuildCommittedStateRegistry({
      state: adapter.state as LorcanaMatchState,
      definitionsKey: adapter,
      getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
    }),
    playerId: actorId,
    cardDef,
    zone: "hand",
  });
  const grantedShiftRules =
    grantedShiftInk === undefined
      ? null
      : getShiftRules(withGrantedShift(cardDef, grantedShiftInk));
  if (grantedShiftRules) {
    for (const shiftTarget of getShiftCandidates(grantedShiftRules)) {
      costModes.push({ cost: "shift", shiftTarget, grantedShift: true });
    }
  }

  if (isSongCard(cardDef)) {
    // CR 8.11.3: read the same sing-cost boosts as the move validator, this-turn
    // ones from G (Naveen's Ukulele) and static ones from the registry (Atlantica).
    const singCostRegistry = getOrBuildCommittedStateRegistry({
      state: adapter.state as LorcanaMatchState,
      definitionsKey: adapter,
      getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
    });
    const getSingerThreshold = (singerId: CardInstanceId) =>
      getSingerThresholdForInstance({
        framework: readContext.framework,
        singerId,
        singerDef: adapter.getDefinitionByInstanceId(singerId),
        getDefinitionByInstanceId: (candidateId) => adapter.getDefinitionByInstanceId(candidateId),
        G: readContext.G,
        registry: singCostRegistry,
      });
    for (const singer of readyCharacters) {
      const threshold = getSingerThreshold(singer);
      if (threshold !== null && threshold >= cardDef.cost) {
        costModes.push({ cost: "sing", singer });
      }
    }

    const singTogetherThreshold = getSingTogetherThreshold(cardDef);
    if (singTogetherThreshold !== null) {
      const singerThresholds = readyCharacters
        .map((singerId) => ({
          singerId,
          threshold: getSingerThreshold(singerId) ?? 0,
        }))
        .filter((entry) => entry.threshold > 0);
      const { combinations, overflow } = enumerateBoundedCombinations(
        singerThresholds,
        1,
        singerThresholds.length,
        searchCaps.singerCombinations,
      );
      if (overflow) {
        diagnostics.push({
          kind: "overflow-skip",
          family: "playCard",
          reason: noteLowerBound(
            "Singer combinations exceeded the automation search cap; keeping the first combinations",
            countBoundedCombinations(singerThresholds.length, 1, singerThresholds.length),
          ),
          cap: searchCaps.singerCombinations,
          actual: countBoundedCombinations(singerThresholds.length, 1, singerThresholds.length),
          sourceCardId: cardId,
        });
      }
      for (const combination of combinations) {
        const totalThreshold = combination.reduce((sum, entry) => sum + entry.threshold, 0);
        if (totalThreshold >= singTogetherThreshold) {
          costModes.push({
            cost: "singTogether",
            singers: stableSortIds(
              adapter.board,
              combination.map((entry) => entry.singerId),
            ),
          });
        }
      }
    }
  }

  return costModes;
}

function isOnlyAnOptionalFreePlay(effect: unknown): boolean {
  const record = effect as { type?: unknown; effect?: { type?: unknown } } | undefined;
  return record?.type === "optional" && record.effect?.type === "play-card";
}

function enumeratePlayCardCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
  searchCaps: AutomatedActionSearchCaps;
}): void {
  const { actorId, adapter, diagnostics, candidates, searchCaps } = args;
  if (!isMoveAvailable(adapter, "playCard")) {
    return;
  }

  for (const cardId of stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "hand"),
  )) {
    const cardDef = adapter.getDefinitionByInstanceId(cardId);
    if (!cardDef) {
      diagnostics.push({
        kind: "unsupported-shape",
        family: "playCard",
        reason: "Card definition could not be resolved for automation planning",
        sourceCardId: cardId,
      });
      continue;
    }

    // An alternative cost is written as an action ability, but nothing resolves.
    const actionAbilities = (cardDef.abilities ?? []).filter(
      (ability): ability is ActionAbilityDefinition =>
        ability.type === "action" && !("alternativeCost" in ability && ability.alternativeCost),
    );
    if (actionAbilities.length > 1) {
      diagnostics.push({
        kind: "unsupported-shape",
        family: "playCard",
        reason:
          "Multiple action abilities on a single play are outside the v1 automation support matrix",
        sourceCardId: cardId,
      });
      continue;
    }
    const resolutionVariants = buildModeVariants({
      adapter,
      analysisPlayerId: actorId,
      diagnostics,
      effect: actionAbilities[0]?.effect as Effect | undefined,
      family: "playCard",
      searchCaps,
      sourceCardId: cardId,
    });
    if (!resolutionVariants) {
      continue;
    }
    // "You may play a character for free" is the whole card: played without a
    // character to play it only discards itself, so the bot keeps it instead.
    const plays = isOnlyAnOptionalFreePlay(actionAbilities[0]?.effect)
      ? resolutionVariants.filter(
          (variant) => variant.resolveOptional !== false && (variant.targets?.length ?? 0) > 0,
        )
      : resolutionVariants;

    const costModes = enumeratePlayCostModes({
      actorId,
      adapter,
      cardDef,
      cardId,
      searchCaps,
      diagnostics,
      standardCostReductionTolerance: getStandardCostReductionTolerance(
        adapter,
        actorId,
        cardDef,
        cardId,
      ),
    });
    for (const cost of costModes) {
      const effect = actionAbilities[0]?.effect as Effect | undefined;
      addVariantCandidates(args, effect, plays, (variant) => ({
        family: "playCard",
        cardId,
        cost,
        ...(typeof variant.choiceIndex === "number" ? { choiceIndex: variant.choiceIndex } : {}),
        ...(typeof variant.resolveOptional === "boolean"
          ? { resolveOptional: variant.resolveOptional }
          : {}),
        ...(variant.targets && variant.targets.length > 0 ? { targets: variant.targets } : {}),
      }));
    }
  }
}

function getActivatedAbilitiesForCard(
  adapter: AutomatedActionPlannerAdapter,
  cardId: CardInstanceId,
): Array<{ ability: ActivatedAbilityDefinition; abilityIndex: number }> {
  const definition = adapter.getDefinitionByInstanceId(cardId);
  if (!definition) {
    return [];
  }

  const printedAbilities = (definition.abilities ?? []).filter(
    (ability): ability is ActivatedAbilityDefinition => ability.type === "activated",
  );
  const registry = getOrBuildCommittedStateRegistry({
    state: adapter.state as LorcanaMatchState,
    definitionsKey: adapter,
    getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
  });
  const grantedAbilities = getGrantedActivatedAbilities({
    state: toStaticAbilityState(adapter.state as LorcanaMatchState),
    cardId,
    getDefinitionByInstanceId: (candidateId) => adapter.getDefinitionByInstanceId(candidateId),
    registry,
  }).map((entry) => entry.ability);

  return [...printedAbilities, ...grantedAbilities].map((ability, abilityIndex) => ({
    ability,
    abilityIndex,
  }));
}

function matchesDiscardCostRequirements(
  definition: LorcanaCardDefinition | undefined,
  ability: ActivatedAbilityDefinition,
): boolean {
  if (!definition) {
    return false;
  }

  const discardCardType =
    ability.cost?.discardCardType ??
    (typeof ability.cost?.discard === "object" ? ability.cost.discard.cardType : undefined);
  if (discardCardType === "song") {
    if (definition.cardType !== "action" || definition.actionSubtype !== "song") {
      return false;
    }
  } else if (
    discardCardType === "character" ||
    discardCardType === "item" ||
    discardCardType === "location" ||
    discardCardType === "action"
  ) {
    if (definition.cardType !== discardCardType) {
      return false;
    }
  }

  const discardCardMinCost = ability.cost?.discardCardMinCost;
  if (typeof discardCardMinCost === "number" && (definition.cost ?? 0) < discardCardMinCost) {
    return false;
  }

  const discardCardName = ability.cost?.discardCardName;
  if (typeof discardCardName === "string" && discardCardName.length > 0) {
    return cardHasName(definition, discardCardName);
  }

  return true;
}

function getRequiredDiscardCardCostCount(ability: ActivatedAbilityDefinition): number {
  const directCount =
    typeof ability.cost?.discardCards === "number"
      ? ability.cost.discardCards
      : typeof ability.cost?.discardCard === "number"
        ? ability.cost.discardCard
        : typeof ability.cost?.discard === "object" &&
            typeof ability.cost.discard.amount === "number"
          ? ability.cost.discard.amount
          : 0;
  return Number.isFinite(directCount) && directCount > 0 ? Math.floor(directCount) : 0;
}

function buildAbilityCostSelectionGroups(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  ability: ActivatedAbilityDefinition;
  cardId: CardInstanceId;
  diagnostics: AutomatedActionDiagnostic[];
  searchCaps: AutomatedActionSearchCaps;
}): AutomatedActionCostSelections[] | null {
  const { actorId, adapter, ability, cardId, diagnostics, searchCaps } = args;
  const actorCharacters = getActorCharactersInPlay(adapter, actorId);
  const actorPlayCards = stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "play"),
  );
  const actorHand = stableSortIds(
    adapter.board,
    getPlayerZoneCardIds(adapter.board, actorId, "hand"),
  );
  const requiredExertCharacters =
    typeof ability.cost?.exertCharacters === "number"
      ? Math.max(0, Math.floor(ability.cost.exertCharacters))
      : ability.cost?.exertCharacter
        ? 1
        : 0;
  const requiredExertItems = Math.max(0, Math.floor(ability.cost?.exertItems ?? 0));
  const requiredRevealCards = Math.max(0, Math.floor(ability.cost?.revealCards ?? 0));
  const requiredBanishItems =
    typeof ability.cost?.banishItem === "number"
      ? Math.max(0, Math.floor(ability.cost.banishItem))
      : ability.cost?.banishItem
        ? 1
        : 0;
  const requiredBanishCharacters = ability.cost?.banishCharacter ? 1 : 0;
  const requiredDiscardCards = getRequiredDiscardCardCostCount(ability);

  // Only characters that can pay: the pool is cut at the search cap.
  const requiredClassification = ability.cost?.exertCharactersClassification;
  const exertCandidatePool = actorCharacters.filter((characterId) => {
    const character = getProjectedCard(adapter.board, characterId);
    const definition = adapter.getDefinitionByInstanceId(characterId);
    const classifications =
      (definition && "classifications" in definition ? definition.classifications : undefined) ??
      [];
    return (
      character?.exerted !== true &&
      character?.drying !== true &&
      (!requiredClassification ||
        classifications.some((classification) => classification === requiredClassification)) &&
      !(ability.cost?.exert === true && characterId === cardId)
    );
  });
  const exertItemPool = actorPlayCards.filter(
    (candidateId) =>
      adapter.getDefinitionByInstanceId(candidateId)?.cardType === "item" &&
      getProjectedCard(adapter.board, candidateId)?.exerted !== true &&
      !(ability.cost?.exert === true && candidateId === cardId),
  );
  const banishItemPool = actorPlayCards.filter(
    (candidateId) =>
      adapter.getDefinitionByInstanceId(candidateId)?.cardType === "item" &&
      !(ability.cost?.banishItemTarget === "another" && candidateId === cardId),
  );
  const banishCharacterPool = actorCharacters.filter(
    (candidateId) => !(ability.cost?.banishCharacterTarget === "another" && candidateId === cardId),
  );
  const discardPool = actorHand.filter((candidateId) =>
    matchesDiscardCostRequirements(adapter.getDefinitionByInstanceId(candidateId), ability),
  );

  // Only cards that share a name can pay together for "reveal 2 cards with the same name".
  const pushSameNameRevealGroup = (): boolean => {
    const combinations = new Map<string, CardInstanceId[]>();
    const cap = searchCaps.targetCombinationsPerFamily;
    let cut = false;
    for (const sameName of getRevealCardCostCandidateGroups(
      actorHand,
      requiredRevealCards,
      true,
      (id) => {
        const definition = adapter.getDefinitionByInstanceId(id);
        return definition ? getCardNameVariants(definition) : [];
      },
    )) {
      const { combinations: payments, overflow } = enumerateBoundedCombinations(
        sameName,
        requiredRevealCards,
        requiredRevealCards,
        cap,
      );
      cut ||= overflow;
      for (const ids of payments) combinations.set(ids.join(" "), ids);
    }
    const payments = [...combinations.values()].slice(0, cap);
    if (cut || combinations.size > cap) {
      diagnostics.push({
        kind: "overflow-skip",
        family: "activateAbility",
        reason:
          "Reveal cost combinations exceeded the configured automation search cap; keeping the first combinations (at least this many)",
        cap,
        actual: Math.max(combinations.size, cap + 1),
        sourceCardId: cardId,
      });
    }
    selectionGroupTotals.push(combinations.size);
    selectionGroups.push(payments.map((revealCards) => ({ revealCards })));
    return payments.length > 0;
  };

  const selectionGroups: AutomatedActionCostSelections[][] = [];
  // Real size of each group before its cap, for the overflow diagnostic.
  const selectionGroupTotals: number[] = [];

  const pushSelectionGroup = (
    family: "activateAbility",
    count: number,
    pool: readonly CardInstanceId[],
    apply: (ids: CardInstanceId[]) => AutomatedActionCostSelections,
  ): boolean => {
    if (count === 0) {
      selectionGroups.push([{}]);
      selectionGroupTotals.push(1);
      return true;
    }
    // A payment needs `count` cards, whatever the cap.
    const poolCap = Math.max(searchCaps.targetPool, count);
    if (pool.length > poolCap) {
      diagnostics.push({
        kind: "overflow-skip",
        family,
        reason:
          "Ability cost pool exceeds the configured automation search cap; keeping the first cards",
        cap: poolCap,
        actual: pool.length,
        sourceCardId: cardId,
      });
    }

    const { combinations, overflow } = enumerateBoundedCombinations(
      pool.slice(0, poolCap),
      count,
      count,
      searchCaps.targetCombinationsPerFamily,
    );
    if (overflow) {
      diagnostics.push({
        kind: "overflow-skip",
        family,
        reason: noteLowerBound(
          "Ability cost combinations exceeded the configured automation search cap; keeping the first combinations",
          countBoundedCombinations(pool.length, count, count),
        ),
        cap: searchCaps.targetCombinationsPerFamily,
        actual: countBoundedCombinations(pool.length, count, count),
        sourceCardId: cardId,
      });
    }
    selectionGroupTotals.push(countBoundedCombinations(pool.length, count, count));
    selectionGroups.push(
      combinations.map((combination) => apply(stableSortIds(adapter.board, combination))),
    );
    return true;
  };

  if (
    !pushSelectionGroup("activateAbility", requiredExertCharacters, exertCandidatePool, (ids) => ({
      exertCharacters: ids,
    })) ||
    !pushSelectionGroup("activateAbility", requiredExertItems, exertItemPool, (ids) => ({
      exertItems: ids,
    })) ||
    !(ability.cost?.revealSameName === true && requiredRevealCards > 0
      ? pushSameNameRevealGroup()
      : pushSelectionGroup("activateAbility", requiredRevealCards, actorHand, (ids) => ({
          revealCards: ids,
        }))) ||
    !pushSelectionGroup("activateAbility", requiredBanishItems, banishItemPool, (ids) => ({
      banishItems: ids,
    })) ||
    !pushSelectionGroup(
      "activateAbility",
      requiredBanishCharacters,
      banishCharacterPool,
      (ids) => ({
        banishCharacters: ids,
      }),
    ) ||
    !pushSelectionGroup("activateAbility", requiredDiscardCards, discardPool, (ids) => ({
      discardCards: ids,
    }))
  ) {
    return null;
  }

  const product = cartesianProduct(selectionGroups, searchCaps.targetCombinationsPerFamily);
  const selectionCount = selectionGroupTotals.reduce(saturatingMultiply, 1);
  if (product.overflow && selectionCount > 0) {
    diagnostics.push({
      kind: "overflow-skip",
      family: "activateAbility",
      reason: noteLowerBound(
        "Ability cost selections exceeded the search cap; keeping the first combinations",
        selectionCount,
      ),
      cap: searchCaps.targetCombinationsPerFamily,
      actual: selectionCount,
      sourceCardId: cardId,
    });
  }

  return product.values.map((parts) =>
    parts.reduce<AutomatedActionCostSelections>(
      (current, next) => ({
        ...current,
        ...(next.banishCharacters ? { banishCharacters: next.banishCharacters } : {}),
        ...(next.banishItems ? { banishItems: next.banishItems } : {}),
        ...(next.discardCards ? { discardCards: next.discardCards } : {}),
        ...(next.exertCharacters ? { exertCharacters: next.exertCharacters } : {}),
        ...(next.exertItems ? { exertItems: next.exertItems } : {}),
        ...(next.revealCards ? { revealCards: next.revealCards } : {}),
      }),
      {},
    ),
  );
}

function enumerateActivateAbilityCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
  searchCaps: AutomatedActionSearchCaps;
}): void {
  const { actorId, adapter, diagnostics, candidates, searchCaps } = args;
  if (!isMoveAvailable(adapter, "activateAbility")) {
    return;
  }

  for (const cardId of getActorCharactersInPlay(adapter, actorId).concat(
    stableSortIds(
      adapter.board,
      getPlayerZoneCardIds(adapter.board, actorId, "play").filter((candidateId) => {
        const definition = adapter.getDefinitionByInstanceId(candidateId);
        return definition?.cardType === "item" || definition?.cardType === "location";
      }),
    ),
    // A Coconut's activated abilities are used from outside play (Coconut format).
    getPlayerZoneCardIds(adapter.board, actorId, "command"),
  )) {
    for (const { ability, abilityIndex } of getActivatedAbilitiesForCard(adapter, cardId)) {
      const costSelections = buildAbilityCostSelectionGroups({
        actorId,
        adapter,
        ability,
        cardId,
        diagnostics,
        searchCaps,
      });
      if (!costSelections) {
        continue;
      }

      const resolutionVariants = buildModeVariants({
        adapter,
        analysisPlayerId: actorId,
        diagnostics,
        effect: ability.effect as Effect | undefined,
        // CR 4.4.3: the cost is paid before targets are chosen.
        excludedTargetId: ability.cost?.banishSelf ? cardId : undefined,
        family: "activateAbility",
        searchCaps,
        sourceCardId: cardId,
      });
      if (!resolutionVariants) {
        continue;
      }
      // An activation carries no yes or no, so a declined variant would read as
      // using the ability without its targets: drop it when an accept exists.
      const hasAccept = resolutionVariants.some((variant) => variant.resolveOptional !== false);
      const activations = hasAccept
        ? resolutionVariants.filter((variant) => variant.resolveOptional !== false)
        : resolutionVariants;

      for (const costSelection of costSelections) {
        const banishedAsCost: readonly string[] = [
          ...(costSelection.banishCharacters ?? []),
          ...(costSelection.banishItems ?? []),
        ];
        for (const variant of activations) {
          if (variant.targets?.some((targetId) => banishedAsCost.includes(targetId))) {
            continue;
          }
          addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
            family: "activateAbility",
            cardId,
            abilityIndex,
            ...(typeof variant.choiceIndex === "number"
              ? { choiceIndex: variant.choiceIndex }
              : {}),
            ...(variant.targets && variant.targets.length > 0 ? { targets: variant.targets } : {}),
            ...(Object.keys(costSelection).length > 0 ? { costs: costSelection } : {}),
          });
        }
      }
    }
  }
}

function enumerateQuestCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  if (!isMoveAvailable(adapter, "quest")) {
    return;
  }

  for (const cardId of getActorCharactersInPlay(adapter, actorId)) {
    // Skip exerted characters — they cannot quest in any scenario. Skip
    // drying characters unless they have a legal exception: the
    // `QuestWhileDrying` keyword (projected `keywords` aggregates base +
    // static keyword grants from other cards) or a self-static
    // `can-quest-turn-played` restriction on the card definition. Any other
    // drying-quester exception would still be caught by engine validation.
    const projected = getProjectedCard(adapter.board, cardId);
    if (projected?.exerted === true) {
      continue;
    }
    if (projected?.drying === true) {
      if (!canQuestTurnPlayed(adapter, cardId)) {
        continue;
      }
    }
    addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
      family: "quest",
      cardId,
    });
  }
}

/** Whether the card says of itself that it can quest the turn it's played. */
function definitionHasSelfStaticCanQuestTurnPlayed(
  definition: LorcanaCardDefinition | undefined,
): boolean {
  if (!definition) {
    return false;
  }
  for (const ability of definition.abilities ?? []) {
    if (ability.type !== "static") {
      continue;
    }
    const effect = ability.effect as {
      type?: string;
      restriction?: string;
      target?: string;
    };
    if (
      effect?.type === "restriction" &&
      effect.restriction === "can-quest-turn-played" &&
      (effect.target === undefined || effect.target === "SELF")
    ) {
      return true;
    }
  }
  return false;
}

/** Whether a character may quest the turn it's played: by keyword, by its own text or by another card. */
function canQuestTurnPlayed(
  adapter: AutomatedActionPlannerAdapter,
  cardId: CardInstanceId,
): boolean {
  return (
    getProjectedCard(adapter.board, cardId)?.keywords?.includes("QuestWhileDrying") === true ||
    definitionHasSelfStaticCanQuestTurnPlayed(adapter.getDefinitionByInstanceId(cardId)) ||
    hasGrantedCanQuestTurnPlayed(adapter, cardId)
  );
}

/** "Can quest the turn they're played" given by another card (Sisu - Emboldened Warrior Coconut). */
function hasGrantedCanQuestTurnPlayed(
  adapter: AutomatedActionPlannerAdapter,
  cardId: CardInstanceId,
): boolean {
  const registry = getOrBuildCommittedStateRegistry({
    state: adapter.state as LorcanaMatchState,
    definitionsKey: adapter,
    getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
  });
  return getEffectsForCard(registry, cardId, "restriction").some(
    (e) => e.payload.restriction === "can-quest-turn-played",
  );
}

function definitionHasSelfStaticChallengeReadyGrant(
  definition: LorcanaCardDefinition | undefined,
): boolean {
  if (!definition) {
    return false;
  }
  for (const ability of definition.abilities ?? []) {
    if (ability.type !== "static") {
      continue;
    }
    const effect = ability.effect as { type?: string; target?: string; ability?: unknown };
    if (effect?.type !== "grant-ability") {
      continue;
    }
    if (effect.target !== undefined && effect.target !== "SELF") {
      continue;
    }
    const granted = effect.ability;
    const grantedType =
      typeof granted === "string"
        ? granted
        : granted && typeof granted === "object" && !Array.isArray(granted)
          ? (granted as { type?: string }).type
          : undefined;
    if (grantedType === "can-challenge-ready") {
      return true;
    }
  }
  return false;
}

function actorHasAnyChallengeReadyGrant(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): boolean {
  for (const cardId of getActorCharactersInPlay(adapter, actorId)) {
    const projected = getProjectedCard(adapter.board, cardId);
    if (
      projected?.temporaryAbilities &&
      Object.prototype.hasOwnProperty.call(projected.temporaryAbilities, "can-challenge-ready")
    ) {
      return true;
    }
    if (definitionHasSelfStaticChallengeReadyGrant(adapter.getDefinitionByInstanceId(cardId))) {
      return true;
    }
  }
  return false;
}

function isDefenderUnchallengeableForAttacker(
  adapter: AutomatedActionPlannerAdapter,
  defenderId: CardInstanceId,
  attackerId: CardInstanceId,
): boolean {
  const projected = getProjectedCard(adapter.board, defenderId);
  if (
    projected?.temporaryRestrictions &&
    Object.prototype.hasOwnProperty.call(projected.temporaryRestrictions, "cant-be-challenged")
  ) {
    return true;
  }

  // Classifications granted by static abilities count for the restriction's
  // target filter, as in challenge-rules (The Thunderquack + Diablo - Stone Servant).
  const registry = getOrBuildCommittedStateRegistry({
    state: adapter.state as LorcanaMatchState,
    definitionsKey: adapter,
    getDefinitionByInstanceId: (id) => adapter.getDefinitionByInstanceId(id),
  });
  return hasStaticChallengerFilteredRestriction({
    state: toStaticAbilityState(adapter.state as LorcanaMatchState),
    cardId: defenderId,
    attackerId,
    getDefinitionByInstanceId: (candidateId) =>
      withGrantedClassifications(
        adapter.getDefinitionByInstanceId(candidateId),
        getEffectsForCard(registry, candidateId, "grant-classification"),
      ),
    // Projected strength includes temporary and static modifiers (CR 6.6.1.1).
    getAttackerStrength: (candidateId) => {
      const projectedStrength = getProjectedCard(adapter.board, candidateId)?.strength;
      if (typeof projectedStrength === "number") {
        return projectedStrength;
      }
      const definition = adapter.getDefinitionByInstanceId(candidateId);
      return definition?.cardType === "character" && typeof definition.strength === "number"
        ? definition.strength
        : 0;
    },
  });
}

function enumerateChallengeCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  if (!isMoveAvailable(adapter, "challenge")) {
    return;
  }

  // Skip exerted attackers — they cannot challenge. Skip drying attackers
  // that don't have Rush. The projected `hasRush` already aggregates base
  // keyword, temporary grants, and static grants from other cards, so this
  // is exact for the Rush exception that `hasRushForChallenge` enforces in
  // challenge-rules.ts. Any other drying-attacker exception would still be
  // caught by the engine validator and produce a diagnostic.
  const attackers = getActorCharactersInPlay(adapter, actorId).filter((cardId) => {
    const projected = getProjectedCard(adapter.board, cardId);
    if (projected?.exerted === true) {
      return false;
    }
    if (projected?.drying === true && projected?.hasRush !== true) {
      return false;
    }
    return true;
  });
  // Defenders include exerted characters and any location. Ready character
  // defenders are normally illegal; only attackers with a `can-challenge-ready`
  // grant (temporary or self-static) may challenge them. If no actor character
  // carries such a grant, ready character defenders can be safely filtered.
  const actorCanChallengeReady = actorHasAnyChallengeReadyGrant(adapter, actorId);
  const defenders = stableSortIds(
    adapter.board,
    adapter.board.playerOrder
      .filter((playerId) => playerId !== actorId)
      .flatMap((playerId) => getPlayerZoneCardIds(adapter.board, playerId, "play"))
      .filter((cardId) => {
        const definition = adapter.getDefinitionByInstanceId(cardId);
        if (definition?.cardType === "location") {
          return true;
        }
        if (definition?.cardType !== "character") {
          return false;
        }
        if (actorCanChallengeReady) {
          return true;
        }
        const projected = getProjectedCard(adapter.board, cardId);
        return projected?.exerted === true;
      }),
  );

  // Evasive defenders can only be challenged by attackers that have Evasive
  // or Alert (engine rule: `canChallengeEvasive` in challenge-rules.ts).
  // The projection's `keywords` already aggregates base + temporary +
  // static keyword grants, so this filter is exact.
  const attackerCanChallengeEvasive = new Map<CardInstanceId, boolean>();
  for (const attackerId of attackers) {
    const projected = getProjectedCard(adapter.board, attackerId);
    const keywords = projected?.keywords ?? [];
    attackerCanChallengeEvasive.set(
      attackerId,
      keywords.includes("Evasive") || keywords.includes("Alert"),
    );
  }

  // Bodyguard "must be challenged if able": when an opposing player has an
  // exerted Bodyguard character that this attacker could legally challenge,
  // every non-Bodyguard character belonging to that owner becomes an illegal
  // target. Locations are not gated by Bodyguard. The check is per-attacker
  // because Evasive filters which Bodyguards count for that attacker (engine:
  // `getBodyguardCandidatesForOwner` in challenge-rules.ts).
  const defenderInfo = new Map<
    CardInstanceId,
    {
      ownerId: PlayerId;
      cardType: "character" | "location";
      hasEvasive: boolean;
      hasBodyguard: boolean;
      exerted: boolean;
    }
  >();
  const bodyguardsByOwner = new Map<
    PlayerId,
    Array<{ cardId: CardInstanceId; hasEvasive: boolean }>
  >();
  for (const playerId of adapter.board.playerOrder) {
    if (playerId === actorId) {
      continue;
    }
    for (const cardId of getPlayerZoneCardIds(adapter.board, playerId, "play")) {
      const definition = adapter.getDefinitionByInstanceId(cardId);
      if (definition?.cardType !== "character" && definition?.cardType !== "location") {
        continue;
      }
      const projected = getProjectedCard(adapter.board, cardId);
      const keywords = projected?.keywords ?? [];
      const info = {
        ownerId: playerId,
        cardType: definition.cardType,
        hasEvasive: projected?.hasEvasive === true,
        hasBodyguard: keywords.includes("Bodyguard"),
        exerted: projected?.exerted === true,
      };
      defenderInfo.set(cardId, info);
      if (info.cardType === "character" && info.hasBodyguard && info.exerted) {
        let list = bodyguardsByOwner.get(playerId);
        if (!list) {
          list = [];
          bodyguardsByOwner.set(playerId, list);
        }
        list.push({ cardId, hasEvasive: info.hasEvasive });
      }
    }
  }

  for (const attackerId of attackers) {
    const canChallengeEvasive = attackerCanChallengeEvasive.get(attackerId) === true;
    const ownersWithMandatoryBodyguard = new Set<PlayerId>();
    for (const [ownerId, list] of bodyguardsByOwner) {
      if (
        list.some(
          (bg) =>
            (canChallengeEvasive || !bg.hasEvasive) &&
            !isDefenderUnchallengeableForAttacker(adapter, bg.cardId, attackerId),
        )
      ) {
        ownersWithMandatoryBodyguard.add(ownerId);
      }
    }

    for (const defenderId of defenders) {
      const info = defenderInfo.get(defenderId);
      if (!info) {
        continue;
      }
      if (isDefenderUnchallengeableForAttacker(adapter, defenderId, attackerId)) {
        continue;
      }
      if (!canChallengeEvasive && info.hasEvasive) {
        continue;
      }
      if (
        info.cardType === "character" &&
        !info.hasBodyguard &&
        ownersWithMandatoryBodyguard.has(info.ownerId)
      ) {
        continue;
      }
      addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
        family: "challenge",
        attackerId,
        defenderId,
        preview: adapter.previewChallenge(attackerId, defenderId),
      });
    }
  }
}

function enumerateMoveCharacterToLocationCandidates(args: {
  actorId: PlayerId;
  adapter: AutomatedActionPlannerAdapter;
  diagnostics: AutomatedActionDiagnostic[];
  candidates: AutomatedActionCandidate[];
}): void {
  const { actorId, adapter, diagnostics, candidates } = args;
  // The availability check knows ink only: a move paid with ink drops is checked below.
  if (
    !isMoveAvailable(adapter, "moveCharacterToLocation") &&
    (adapter.board.players[actorId]?.inkDrops ?? 0) === 0
  ) {
    return;
  }

  const characters = getActorCharactersInPlay(adapter, actorId);
  const locations = getActorLocationsInPlay(adapter, actorId);
  const actorHasMoveCostReduction = hasMoveCostReductionInPlay(adapter, actorId);

  for (const characterId of characters) {
    const currentLocationId = getProjectedCard(adapter.board, characterId)?.atLocationId;
    for (const locationId of locations) {
      if (
        currentLocationId &&
        currentLocationId !== locationId &&
        isSameLocationCard(
          adapter.getDefinitionByInstanceId(currentLocationId),
          adapter.getDefinitionByInstanceId(locationId),
        )
      ) {
        // Moving between two copies of the same location changes nothing. The move is
        // legal (CR 4.7) and has no per-turn limit, so with a free move cost the bot
        // would move the character back and forth until the action limit.
        continue;
      }
      if (
        currentLocationId &&
        currentLocationId !== locationId &&
        (actorHasMoveCostReduction || getLocationMoveCost(adapter, locationId) <= 0) &&
        !isLocationMovePotentialIncrease(adapter, currentLocationId, locationId)
      ) {
        // The same loop works between two different locations when the move is free. A
        // free move by a character already at a location must therefore raise a fixed
        // potential (abilities, then lore, then instance id); the bot can never move it
        // back to where it came from, runs out of moves and passes. Paid moves are bounded
        // by ink and stay as they were; a move that may be free is treated as free.
        continue;
      }
      addValidatedCandidate(adapter, diagnostics, actorId, candidates, {
        family: "moveCharacterToLocation",
        characterId,
        locationId,
      });
    }
  }
}

/**
 * Whether the actor controls a card with a static move-cost reduction. The engine lowers
 * a move's cost only from those abilities, so without one a move costs the location's
 * move cost.
 */
function hasMoveCostReductionInPlay(
  adapter: AutomatedActionPlannerAdapter,
  actorId: PlayerId,
): boolean {
  return getPlayerZoneCardIds(adapter.board, actorId, "play").some((cardId) =>
    (adapter.getDefinitionByInstanceId(cardId)?.abilities ?? []).some((ability) => {
      const candidate = ability as { type?: string; effect?: { type?: string } };
      return candidate.type === "static" && candidate.effect?.type === "move-cost-reduction";
    }),
  );
}

function getLocationMoveCost(
  adapter: AutomatedActionPlannerAdapter,
  locationId: CardInstanceId,
): number {
  const definition = adapter.getDefinitionByInstanceId(locationId);
  const baseMoveCost = definition ? (getMoveCost(definition) ?? 0) : 0;
  const projectedMoveCost = getProjectedCard(adapter.board, locationId)?.moveCost;
  return Math.min(baseMoveCost, projectedMoveCost ?? baseMoveCost);
}

function getLocationMovePotential(
  adapter: AutomatedActionPlannerAdapter,
  locationId: CardInstanceId,
): { lore: number; tier: number } {
  const definition = adapter.getDefinitionByInstanceId(locationId);
  return {
    lore:
      getProjectedCard(adapter.board, locationId)?.lore ??
      (definition as { lore?: number } | undefined)?.lore ??
      0,
    tier: (definition?.abilities?.length ?? 0) > 0 ? 1 : 0,
  };
}

/**
 * Whether a move raises the planner's location potential: a location with abilities
 * (move-in triggers included) ranks above one without, then higher lore, then the higher
 * instance id. The potential is fixed for the turn, so a chain of such moves can never
 * return to an earlier location.
 */
function isLocationMovePotentialIncrease(
  adapter: AutomatedActionPlannerAdapter,
  fromLocationId: CardInstanceId,
  toLocationId: CardInstanceId,
): boolean {
  const from = getLocationMovePotential(adapter, fromLocationId);
  const to = getLocationMovePotential(adapter, toLocationId);
  if (from.tier !== to.tier) {
    return to.tier > from.tier;
  }
  if (from.lore !== to.lore) {
    return to.lore > from.lore;
  }
  return toLocationId > fromLocationId;
}

function isSameLocationCard(
  left: LorcanaCardDefinition | undefined,
  right: LorcanaCardDefinition | undefined,
): boolean {
  return (
    left !== undefined &&
    right !== undefined &&
    left.name === right.name &&
    left.version === right.version
  );
}

function summarizeDiagnostics(result: {
  actorId?: PlayerId;
  candidates: AutomatedActionCandidate[];
  diagnostics: AutomatedActionDiagnostic[];
}): AutomatedActionEnumerationResult {
  return {
    actorId: result.actorId,
    candidates: result.candidates,
    diagnostics: result.diagnostics,
    unsupportedSkips: result.diagnostics.filter(
      (diagnostic) =>
        diagnostic.kind === "unsupported-shape" || diagnostic.kind === "overflow-skip",
    ),
    validationSkips: result.diagnostics.filter(
      (
        diagnostic,
      ): diagnostic is Extract<AutomatedActionDiagnostic, { kind: "validation-reject" }> =>
        diagnostic.kind === "validation-reject",
    ),
  };
}

function createBasicCandidateSummary(
  candidate: AutomatedActionCandidate,
): AutomatedActionCandidateSummary {
  return {
    candidate,
    family: candidate.family,
    heuristics: [],
    stableKey: getCandidateKey(candidate),
  };
}

function createTraceFromPlan(args: {
  blocked?: AutomatedActionBlockedState;
  executionAttempts?: AutomatedActionExecutionAttempt[];
  fallbackTaken?: AutomatedActionFallback;
  finalResult?: CommandResult;
  kind: AutomatedActionDecisionTrace["kind"];
  plan: PlannedAutomatedActions;
  selectedCandidate?: AutomatedActionCandidate;
}): AutomatedActionDecisionTrace {
  const {
    blocked,
    executionAttempts = [],
    fallbackTaken,
    finalResult,
    kind,
    plan,
    selectedCandidate,
  } = args;
  const selectedSummary = plan.orderedCandidateSummaries.find(
    (summary) => summary.candidate === selectedCandidate,
  );

  return {
    actorId: plan.enumeration.actorId,
    ...(plan.actorDeckSignature ? { actorDeckSignature: plan.actorDeckSignature } : {}),
    boardSnapshot: plan.boardSnapshot,
    ...(blocked ? { blocked } : {}),
    diagnostics: plan.enumeration.diagnostics,
    executionAttempts: executionAttempts.map(({ candidate, result }) => ({
      candidate:
        plan.orderedCandidateSummaries.find((summary) => summary.candidate === candidate) ??
        createBasicCandidateSummary(candidate),
      ...(result.success
        ? { stateId: result.stateID }
        : {
            error: result.error,
            errorCode: result.errorCode,
            stateId: result.currentStateID,
          }),
      success: result.success,
    })),
    ...(fallbackTaken ? { fallbackTaken } : {}),
    ...(finalResult
      ? {
          finalResult: finalResult.success
            ? {
                stateId: finalResult.stateID,
                success: true,
              }
            : {
                error: finalResult.error,
                errorCode: finalResult.errorCode,
                stateId: finalResult.currentStateID,
                success: false,
              },
        }
      : {}),
    gameSegment: plan.gameSegment,
    ...(plan.informationPolicy ? { informationPolicy: plan.informationPolicy } : {}),
    kind,
    ...(plan.opponentKnowledgeSource
      ? { opponentKnowledgeSource: plan.opponentKnowledgeSource }
      : {}),
    orderedCandidates: plan.orderedCandidateSummaries,
    phase: plan.phase,
    ...(selectedSummary ? { selectedCandidate: selectedSummary } : {}),
    step: plan.step,
    strategyName: plan.strategyName,
    turnNumber: plan.turnNumber,
    unsupportedSkips: plan.enumeration.unsupportedSkips,
    validationSkips: plan.enumeration.validationSkips,
  };
}

function buildStrategyFallbackChain(strategy: AutomatedActionExecutionOptions["strategy"]) {
  void strategy;
  return [];
}

/** Planning only reads the state, and checks up to thousands of candidates against it. */
function planAutomatedActions(
  adapter: AutomatedActionPlannerAdapter,
  options: AutomatedActionEnumerationOptions = {},
  seedDiagnostics: AutomatedActionDiagnostic[] = [],
): PlannedAutomatedActions {
  return withStableState(adapter.state, () =>
    planAutomatedActionsForStableState(adapter, options, seedDiagnostics),
  );
}

function planAutomatedActionsForStableState(
  adapter: AutomatedActionPlannerAdapter,
  options: AutomatedActionEnumerationOptions,
  seedDiagnostics: AutomatedActionDiagnostic[],
): PlannedAutomatedActions {
  const diagnostics = [...seedDiagnostics];
  const actorId = adapter.actorId;
  const strategy = options.strategy ?? deckAwareLoreRaceAutomatedActionStrategy;
  const informationPolicy = strategy.informationPolicy ?? "fair";
  // The board snapshot only feeds decision traces; build it on first read so
  // callers that never trace (fast rollouts) do not pay for it.
  let boardSnapshotCache: PlannedAutomatedActions["boardSnapshot"] | undefined;
  const getBoardSnapshot = (): PlannedAutomatedActions["boardSnapshot"] =>
    (boardSnapshotCache ??= createAutomatedActionBoardSnapshot({
      board: adapter.board,
      state: adapter.state,
    }));
  if (options.ordering !== "enumeration") {
    // Default path: snapshot the board up front, exactly as before.
    getBoardSnapshot();
  }

  if (!actorId) {
    diagnostics.push({
      kind: "actor-resolution",
      source: "unresolved",
      reason: "Unable to resolve an actor for automated action planning",
    });
    return {
      get boardSnapshot() {
        return getBoardSnapshot();
      },
      enumeration: summarizeDiagnostics({ actorId, candidates: [], diagnostics }),
      gameSegment: adapter.board.gameSegment,
      informationPolicy,
      opponentKnowledgeSource: "none",
      orderedCandidateSummaries: [],
      phase: adapter.board.phase,
      step: adapter.board.step,
      strategyName: strategy.name,
      turnNumber: adapter.board.turnNumber,
    };
  }

  const searchCaps = mergeSearchCaps(options.searchCaps);
  const candidates: AutomatedActionCandidate[] = [];

  enumerateChooseWhoGoesFirstCandidates({ actorId, adapter, diagnostics, candidates });
  enumerateAlterHandCandidates({ actorId, adapter, diagnostics, candidates });
  enumerateResolveBagCandidates({ actorId, adapter, diagnostics, candidates, searchCaps });
  enumerateResolveEffectCandidates({ actorId, adapter, diagnostics, candidates, searchCaps });
  enumerateQuestCandidates({ actorId, adapter, diagnostics, candidates });
  enumeratePlayCardCandidates({ actorId, adapter, diagnostics, candidates, searchCaps });
  enumerateActivateAbilityCandidates({ actorId, adapter, diagnostics, candidates, searchCaps });
  enumeratePutInkCandidates({ actorId, adapter, diagnostics, candidates });
  enumerateMoveCharacterToLocationCandidates({ actorId, adapter, diagnostics, candidates });
  enumerateChallengeCandidates({ actorId, adapter, diagnostics, candidates });

  const uniqueCandidates = [
    ...new Map(candidates.map((candidate) => [getCandidateKey(candidate), candidate])).values(),
  ];

  if (options.ordering === "enumeration") {
    // Fast path: no deck profiling and no strategy scoring. Candidates keep the
    // planner's family enumeration order.
    return {
      get boardSnapshot() {
        return getBoardSnapshot();
      },
      enumeration: summarizeDiagnostics({ actorId, candidates: uniqueCandidates, diagnostics }),
      gameSegment: adapter.board.gameSegment,
      informationPolicy,
      opponentKnowledgeSource: "none",
      orderedCandidateSummaries: uniqueCandidates.map((candidate) =>
        createBasicCandidateSummary(candidate),
      ),
      phase: adapter.board.phase,
      step: adapter.board.step,
      strategyName: "enumeration-order",
      turnNumber: adapter.board.turnNumber,
    };
  }

  const planningContext: AutomatedActionPlanningContext = {
    actorId,
    authoritativeHints: adapter.authoritativeHints,
    board: adapter.board,
    canPassTurn: adapter.availableMoveIds.includes("passTurn"),
    canQuestTurnPlayed: (cardId) => canQuestTurnPlayed(adapter, cardId),
    getActivatedAbilityEffect: (cardId, abilityIndex) =>
      getActivatedAbilitiesForCard(adapter, cardId)[abilityIndex]?.ability.effect,
    ...buildAutomatedActionDeckPlanningMetadata({
      actorId,
      authoritativeHints: adapter.authoritativeHints,
      board: adapter.board,
      informationPolicy,
      staticResources: adapter.staticResources,
    }),
    diagnostics: {
      push(diagnostic) {
        diagnostics.push(diagnostic);
      },
    },
    gameSegment: adapter.board.gameSegment,
    phase: adapter.board.phase,
    step: adapter.board.step,
    turnNumber: adapter.board.turnNumber,
  };
  const orderedCandidateSummaries =
    strategy.summarizeCandidates(planningContext, uniqueCandidates) ??
    uniqueCandidates.map((candidate) => createBasicCandidateSummary(candidate));

  return {
    actorDeckSignature: planningContext.actorDeckProfile?.signature,
    get boardSnapshot() {
      return getBoardSnapshot();
    },
    enumeration: summarizeDiagnostics({
      actorId,
      candidates: orderedCandidateSummaries.map(({ candidate }) => candidate),
      diagnostics,
    }),
    gameSegment: adapter.board.gameSegment,
    informationPolicy: planningContext.informationPolicy,
    opponentKnowledgeSource: planningContext.opponentKnowledgeSource,
    orderedCandidateSummaries,
    phase: adapter.board.phase,
    step: adapter.board.step,
    strategyName: strategy.name,
    turnNumber: adapter.board.turnNumber,
  };
}

export function enumerateAutomatedActionsWithAdapter(
  adapter: AutomatedActionPlannerAdapter,
  options: AutomatedActionEnumerationOptions = {},
  seedDiagnostics: AutomatedActionDiagnostic[] = [],
): AutomatedActionEnumerationResult {
  const plan = planAutomatedActions(toTwoSeatPlanningAdapter(adapter), options, seedDiagnostics);
  options.traceSink?.push(
    createTraceFromPlan({
      kind: "enumeration",
      plan,
    }),
  );
  return plan.enumeration;
}

export function takeAutomatedActionWithAdapter(
  adapter: AutomatedActionPlannerAdapter,
  options: AutomatedActionExecutionOptions = {},
  seedDiagnostics: AutomatedActionDiagnostic[] = [],
): AutomatedActionExecutionResult {
  adapter = toTwoSeatPlanningAdapter(adapter);
  let plan = planAutomatedActions(adapter, options, seedDiagnostics);
  let enumeration = plan.enumeration;
  const actorId = enumeration.actorId;
  if (!actorId) {
    const result = {
      actorId,
      blocked: undefined,
      diagnostics: enumeration.diagnostics,
      executionAttempts: [],
      finalResult: adapter.createErrorResult(
        "Unable to resolve an actor for automated action execution",
        "AUTOMATED_ACTION_ACTOR_UNRESOLVED",
      ),
      orderedCandidates: enumeration.candidates,
      unsupportedSkips: enumeration.unsupportedSkips,
      validationSkips: enumeration.validationSkips,
    };

    options.traceSink?.push(
      createTraceFromPlan({
        blocked: result.blocked,
        finalResult: result.finalResult,
        kind: "execution",
        plan,
      }),
    );

    return result;
  }

  const executionAttempts: AutomatedActionExecutionAttempt[] = [];
  const failureBudget =
    options.maxExecutionFailures ?? DEFAULT_AUTOMATED_ACTION_MAX_EXECUTION_FAILURES;
  const attemptedCandidateKeys = new Set<string>();
  let failures = 0;
  let blocked: AutomatedActionBlockedState | undefined;
  let selectedCandidate: AutomatedActionCandidate | undefined;
  let finalResult = adapter.createErrorResult(
    "No automated action candidates were available",
    "AUTOMATED_ACTION_NO_CANDIDATES",
  );

  const executePlan = (currentPlan: PlannedAutomatedActions): boolean => {
    plan = currentPlan;
    enumeration = currentPlan.enumeration;

    for (const candidate of currentPlan.enumeration.candidates) {
      const candidateKey = getCandidateKey(candidate);
      if (attemptedCandidateKeys.has(candidateKey)) {
        continue;
      }

      attemptedCandidateKeys.add(candidateKey);
      const result = adapter.executeCandidate(actorId, candidate);
      executionAttempts.push({ candidate, result });
      if (result.success) {
        selectedCandidate = candidate;
        finalResult = result;
        return true;
      }

      finalResult = result;
      failures += 1;
      if (failures >= failureBudget) {
        return true;
      }
    }

    return false;
  };

  executePlan(plan);

  if (!selectedCandidate && executionAttempts.length > 0 && failures < failureBudget) {
    for (const strategy of buildStrategyFallbackChain(options.strategy)) {
      const fallbackPlan = planAutomatedActions(adapter, { ...options, strategy }, seedDiagnostics);
      const attemptsBeforeStrategy = executionAttempts.length;
      if (executePlan(fallbackPlan)) {
        break;
      }

      if (executionAttempts.length === attemptsBeforeStrategy) {
        continue;
      }
    }
  }

  let fallbackTaken: AutomatedActionFallback | undefined;
  if (!selectedCandidate) {
    const passResult = adapter.passTurn(actorId);
    if (passResult.success) {
      fallbackTaken = "passTurn";
      finalResult = passResult;
    } else {
      blocked = {
        reason: executionAttempts.length > 0 ? "execution-failures" : "no-candidates",
        passTurnError: passResult.error,
        passTurnErrorCode: passResult.errorCode,
      };
      finalResult = adapter.createNoopResult();
    }
  }

  const result = {
    actorId,
    blocked,
    diagnostics: enumeration.diagnostics,
    executionAttempts,
    fallbackTaken,
    finalResult,
    orderedCandidates: enumeration.candidates,
    selectedCandidate,
    unsupportedSkips: enumeration.unsupportedSkips,
    validationSkips: enumeration.validationSkips,
  };

  options.traceSink?.push(
    createTraceFromPlan({
      blocked,
      executionAttempts,
      fallbackTaken,
      finalResult,
      kind: "execution",
      plan,
      selectedCandidate,
    }),
  );

  return result;
}
