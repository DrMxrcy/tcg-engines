import {
  getRevealCardCostCandidateGroups,
  getRevealedSameNameCard,
} from "./reveal-card-cost-candidates";
import { cardHasName, getCardNameVariants } from "../../../card-utils";
import type { CardInstanceId, PlayerId, RuntimeValidationResult } from "#core";
import type {
  ActivatedAbilityDefinition,
  LorcanaCard,
  LorcanaCardMeta,
  LorcanaG,
  LorcanaMoveDefinition,
} from "../../../types";
import { createLorcanaLogProjection } from "../../../types";
import {
  analyzeActivateAbilityEffectResolutionSlots,
  allowPartialSelection,
  analyzeEffectTargets,
  flattenNormalizedTargetSelection,
  mergeActivateAbilityEffectSelectionsToTargets,
  validateAndNormalizeTargetSelection,
} from "../../../targeting/runtime";
import { getBanishCharacterCostCandidateIds } from "./banish-character-cost-candidates";
import {
  banishAsAbilityCost,
  buildStaticContexts,
  getCardDefinition,
  validateNoPendingEffects,
} from "../../../operations";
import {
  validateInitialChoiceIndex,
  resolveActionEffect,
} from "../../resolution/action-effects/composed-effect-resolver";
import {
  getTargetedPlayCardEffect,
  isContextDependentPlayCardFilter,
  validatePlayCardEffectSelection,
} from "../../resolution/action-effects/play-card-effect";
import type { ActionResolutionInput } from "../../resolution/action-effects/types";
import { payBasicCost, validateBasicCost } from "../../rules/play-card-rules";
import {
  emitTriggeredLorcanaEvent,
  flushTriggeredEventsToBag,
  queueTriggeredEvent,
} from "../../effects/triggered-abilities";
import { emitBeChosenEvents } from "../../effects/be-chosen";
import { discardCardsAsCost } from "../../effects/discard-cost";
import { recordBanishedCharacterThisTurn } from "../../state/turn-metrics";
import { getPlayerCoconutIds } from "../../state/coconut-source";
import { getGrantedActivatedAbilities } from "../../rules/static-ability-utils";
import { getOrBuildMoveRegistry } from "../../rules/move-registry-cache";
import { getEffectsForCard } from "../../../rules/static-effect-registry";
import { evaluateCondition } from "../../../rules/condition-evaluator";
import { buildConditionContext } from "../../../rules/condition-context";
import { getEffectiveStrength } from "../../../rules/derived-state";
import {
  flattenSlottedTargets,
  isSlottedTargetInput,
  type SlottedTargetInput,
} from "../../../targeting/slotted-targets";

/**
 * Activated-ability target input may arrive as a flat array (legacy / client),
 * a slotted discriminated object (new multi-slot API), or undefined. This
 * helper flattens any shape into the `CardInstanceId[]` the downstream validator
 * and resolver expect, without allocating when the input is already flat.
 */
function normalizeActivateAbilityTargets(targets: unknown): CardInstanceId[] | undefined {
  if (targets === undefined) {
    return undefined;
  }
  if (isSlottedTargetInput(targets)) {
    return flattenSlottedTargets(targets).filter(
      (id): id is CardInstanceId => typeof id === "string",
    );
  }
  if (Array.isArray(targets)) {
    return targets.filter((id): id is CardInstanceId => typeof id === "string");
  }
  if (typeof targets === "string") {
    return [targets as CardInstanceId];
  }
  return undefined;
}

type ActivatedAbilityValidationContext = Parameters<
  NonNullable<LorcanaMoveDefinition<"activateAbility">["validate"]>
>[0];
type ActivatedAbilityReadableContext =
  | ActivatedAbilityValidationContext
  | Parameters<LorcanaMoveDefinition<"activateAbility">["execute"]>[0];

function getControlledCardsInPlay(
  ctx: ActivatedAbilityReadableContext,
  playerId: PlayerId,
): readonly string[] {
  return ctx.framework.zones.getCards({ zone: "play", playerId });
}

/** The player's Coconut (Coconut format), whose activated abilities are used from outside play. */
function getControlledCoconuts(
  ctx: ActivatedAbilityReadableContext,
  playerId: PlayerId,
): readonly string[] {
  return getPlayerCoconutIds(ctx.framework.state, playerId);
}

function getActivatedAbilitiesForCard(
  ctx: ActivatedAbilityReadableContext,
  cardId: CardInstanceId,
  cardDef: LorcanaCard,
): ActivatedAbilityDefinition[] {
  const printedAbilities = (cardDef.abilities ?? []).filter(
    (ability): ability is ActivatedAbilityDefinition => ability.type === "activated",
  );
  const registry = getOrBuildMoveRegistry(ctx);
  const grantedAbilities = getGrantedActivatedAbilities({
    state: ctx.framework.state,
    cardId,
    getDefinitionByInstanceId: (instanceId) => getCardDefinition(ctx, instanceId),
    registry,
  }).map((entry) => entry.ability);

  return [...printedAbilities, ...grantedAbilities];
}

function getActivatedAbilityByIndex(
  ctx: ActivatedAbilityReadableContext,
  cardId: CardInstanceId,
  cardDef: LorcanaCard,
  abilityIndex: number | undefined,
): ActivatedAbilityDefinition | undefined {
  if (!Number.isInteger(abilityIndex) || abilityIndex === undefined || abilityIndex < 0) {
    return undefined;
  }

  return getActivatedAbilitiesForCard(ctx, cardId, cardDef)[abilityIndex];
}

function getUsesPerTurn(ability: ActivatedAbilityDefinition): number | undefined {
  const rawUsesPerTurn = (ability as { usesPerTurn?: unknown }).usesPerTurn;
  if (typeof rawUsesPerTurn === "number" && Number.isFinite(rawUsesPerTurn)) {
    return rawUsesPerTurn;
  }
  const restrictions = (ability as { restrictions?: readonly { type: string }[] }).restrictions;
  if (restrictions?.some((r) => r.type === "once-per-turn")) {
    return 1;
  }
  return undefined;
}

function isOncePerGame(ability: ActivatedAbilityDefinition): boolean {
  const restrictions = (ability as { restrictions?: readonly { type: string }[] }).restrictions;
  return restrictions?.some((r) => r.type === "once-per-game") === true;
}

function getOncePerGameUsageKey(cardId: string, abilityId: string): string {
  return `${cardId}:${abilityId}`;
}

/** CR 6.1.13.2: tracked per player and per ability copy for the whole game. */
function hasUsedOncePerGameAbility(
  G: {
    readonly oncePerGameAbilityUses?: Readonly<Record<string, Readonly<Record<string, number>>>>;
  },
  playerId: PlayerId,
  cardId: string,
  abilityId: string,
): boolean {
  return (
    G.oncePerGameAbilityUses?.[playerId]?.[getOncePerGameUsageKey(cardId, abilityId)] !== undefined
  );
}

function recordOncePerGameAbilityUse(
  G: LorcanaG,
  playerId: PlayerId,
  cardId: string,
  abilityId: string,
  turn: number,
): void {
  const uses = (G.oncePerGameAbilityUses ??= {});
  const playerUses = (uses[playerId] ??= {});
  playerUses[getOncePerGameUsageKey(cardId, abilityId)] = turn;
}

function getAbilityUsageCount(
  meta: LorcanaCardMeta | undefined,
  abilityId: string,
  currentTurn: number,
): number {
  const recordedTurn = meta?.activatedAbilityUseTurns?.[abilityId];
  if (recordedTurn !== currentTurn) {
    return 0;
  }

  return meta?.activatedAbilityUses?.[abilityId] ?? 0;
}

function createFailure(
  error: string,
  errorCode: string,
): Extract<RuntimeValidationResult, { valid: false }> {
  return {
    valid: false,
    error,
    errorCode,
  };
}

const COST_KEYS: ReadonlySet<string> = new Set<
  keyof NonNullable<ActivatedAbilityReadableContext["args"]["costs"]>
>([
  "banishCharacters",
  "banishItems",
  "exertCharacters",
  "exertItems",
  "discardCards",
  "revealCards",
]);

/** A cost the engine doesn't know is refused, not ignored. */
function validateCostKeys(costs: unknown): RuntimeValidationResult {
  if (costs === undefined) {
    return { valid: true };
  }
  const isValid =
    typeof costs === "object" &&
    costs !== null &&
    Object.entries(costs).every(
      ([key, cards]) =>
        COST_KEYS.has(key) &&
        (cards === undefined ||
          (Array.isArray(cards) && cards.every((cardId) => typeof cardId === "string"))),
    );
  return isValid
    ? { valid: true }
    : createFailure("Unknown or malformed ability cost selection", "ABILITY_COSTS_INVALID");
}

function getRequestedExertCharacterCosts(ctx: ActivatedAbilityReadableContext): CardInstanceId[] {
  const requestedCosts = ctx.args.costs?.exertCharacters;
  if (!Array.isArray(requestedCosts)) {
    return [];
  }

  return requestedCosts.filter((cardId): cardId is CardInstanceId => typeof cardId === "string");
}

function getRequestedExertItemCosts(ctx: ActivatedAbilityReadableContext): CardInstanceId[] {
  const requestedCosts = ctx.args.costs?.exertItems;
  if (!Array.isArray(requestedCosts)) {
    return [];
  }

  return requestedCosts.filter((cardId): cardId is CardInstanceId => typeof cardId === "string");
}

function getRequiredExertItemCostCount(ability: ActivatedAbilityDefinition): number {
  const cost = ability.cost ?? {};
  if (typeof cost.exertItems === "number" && Number.isFinite(cost.exertItems)) {
    return Math.max(0, Math.floor(cost.exertItems));
  }
  return 0;
}

/** The {E} of the ability itself: that card can't be exerted for another part of the cost. */
function isExertedAsSource(
  ctx: ActivatedAbilityReadableContext,
  ability: ActivatedAbilityDefinition,
  cardId: CardInstanceId | string,
): boolean {
  return ability.cost?.exert === true && cardId === ctx.args.cardId;
}

function getEligibleExertItemCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): CardInstanceId[] {
  return getControlledCardsInPlay(ctx, currentPlayer).filter((cardId) => {
    if (isExertedAsSource(ctx, ability, cardId)) {
      return false;
    }
    const definition = getCardDefinition(ctx, cardId);
    if (!definition || definition.cardType !== "item") {
      return false;
    }
    const cardMeta = ctx.cards.require(cardId).meta as LorcanaCardMeta | undefined;
    return cardMeta?.state !== "exerted";
  }) as CardInstanceId[];
}

function validateExertItemCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): RuntimeValidationResult {
  const requiredCount = getRequiredExertItemCostCount(ability);
  const requestedCosts = getRequestedExertItemCosts(ctx);

  if (requiredCount === 0) {
    if (requestedCosts.length > 0) {
      return createFailure(
        "Ability does not use exerted item costs",
        "ABILITY_COST_SELECTION_UNEXPECTED",
      );
    }
    return { valid: true };
  }

  const eligibleCosts = getEligibleExertItemCostCards(ctx, currentPlayer, ability);
  if (eligibleCosts.length < requiredCount) {
    return createFailure(
      "Not enough eligible items in play to pay the exert cost",
      "ABILITY_COST_SELECTION_UNAVAILABLE",
    );
  }

  if (requestedCosts.length === 0) {
    if (eligibleCosts.length > requiredCount) {
      return createFailure(
        `Ability requires ${requiredCount} exert item cost selection${requiredCount === 1 ? "" : "s"}`,
        "ABILITY_COST_SELECTION_MISSING",
      );
    }
    return { valid: true };
  }

  if (requestedCosts.length !== requiredCount) {
    return createFailure(
      `Ability requires ${requiredCount} exert item cost selection${requiredCount === 1 ? "" : "s"}`,
      "ABILITY_COST_SELECTION_MISMATCH",
    );
  }

  if (new Set(requestedCosts).size !== requestedCosts.length) {
    return createFailure("Exerted item costs must be unique", "ABILITY_COST_SELECTION_DUPLICATE");
  }

  const eligibleSet = new Set(eligibleCosts);
  for (const cardId of requestedCosts) {
    if (!eligibleSet.has(cardId)) {
      return createFailure(
        "Exerted item cost must be one of your ready items in play",
        "ABILITY_COST_CARD_INVALID",
      );
    }
  }

  return { valid: true };
}

function resolveExertItemCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): CardInstanceId[] {
  const requestedCosts = getRequestedExertItemCosts(ctx);
  if (requestedCosts.length > 0) {
    return requestedCosts;
  }

  const requiredCount = getRequiredExertItemCostCount(ability);
  if (requiredCount === 0) {
    return [];
  }

  return getEligibleExertItemCostCards(ctx, currentPlayer, ability).slice(0, requiredCount);
}

function getRequestedBanishItemCosts(ctx: ActivatedAbilityReadableContext): CardInstanceId[] {
  const requestedCosts = ctx.args.costs?.banishItems;
  if (!Array.isArray(requestedCosts)) {
    return [];
  }

  return requestedCosts.filter((cardId): cardId is CardInstanceId => typeof cardId === "string");
}

function getRequestedBanishCharacterCosts(ctx: ActivatedAbilityReadableContext): CardInstanceId[] {
  const requestedCosts = ctx.args.costs?.banishCharacters;
  if (!Array.isArray(requestedCosts)) {
    return [];
  }

  return requestedCosts.filter((cardId): cardId is CardInstanceId => typeof cardId === "string");
}

function getRequiredExertCharacterCostCount(ability: ActivatedAbilityDefinition): number {
  const cost = ability.cost ?? {};
  if (typeof cost.exertCharacters === "number" && Number.isFinite(cost.exertCharacters)) {
    return Math.max(0, Math.floor(cost.exertCharacters));
  }

  return cost.exertCharacter ? 1 : 0;
}

function getRequiredBanishItemCostCount(ability: ActivatedAbilityDefinition): number {
  const banishItem = ability.cost?.banishItem;
  if (typeof banishItem === "number") {
    return Math.max(0, Math.floor(banishItem));
  }
  return banishItem ? 1 : 0;
}

function getRequiredBanishCharacterCostCount(ability: ActivatedAbilityDefinition): number {
  return ability.cost?.banishCharacter ? 1 : 0;
}

function getRequestedDiscardCardCosts(ctx: ActivatedAbilityReadableContext): CardInstanceId[] {
  const requestedCosts = ctx.args.costs?.discardCards;
  if (!Array.isArray(requestedCosts)) {
    return [];
  }

  return requestedCosts.filter((cardId): cardId is CardInstanceId => typeof cardId === "string");
}

function getEligibleBanishItemCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): CardInstanceId[] {
  return getControlledCardsInPlay(ctx, currentPlayer).filter((cardId) => {
    const definition = getCardDefinition(ctx, cardId);
    return (
      definition?.cardType === "item" &&
      !(ability.cost?.banishItemTarget === "another" && cardId === sourceCardId)
    );
  }) as CardInstanceId[];
}

function getEligibleBanishCharacterCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): CardInstanceId[] {
  return getBanishCharacterCostCandidateIds(ctx, currentPlayer, ability, sourceCardId);
}

function resolveBanishItemCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): CardInstanceId[] {
  const requestedCosts = getRequestedBanishItemCosts(ctx);
  if (requestedCosts.length > 0) {
    return requestedCosts;
  }

  const requiredCount = getRequiredBanishItemCostCount(ability);
  if (requiredCount === 0) {
    return [];
  }

  return getEligibleBanishItemCostCards(ctx, currentPlayer, ability, sourceCardId).slice(
    0,
    requiredCount,
  );
}

function resolveBanishCharacterCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): CardInstanceId[] {
  const requestedCosts = getRequestedBanishCharacterCosts(ctx);
  if (requestedCosts.length > 0) {
    return requestedCosts;
  }

  const requiredCount = getRequiredBanishCharacterCostCount(ability);
  if (requiredCount === 0) {
    return [];
  }

  return getEligibleBanishCharacterCostCards(ctx, currentPlayer, ability, sourceCardId).slice(
    0,
    requiredCount,
  );
}

function getRequiredDiscardCardCostCount(ability: ActivatedAbilityDefinition): number {
  const cost = ability.cost ?? {};
  const rawCount =
    typeof cost.discardCards === "number"
      ? cost.discardCards
      : typeof cost.discardCard === "number"
        ? cost.discardCard
        : typeof cost.discard?.amount === "number"
          ? cost.discard.amount
          : 0;

  return Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
}

function getDiscardCardTypeRequirement(
  ability: ActivatedAbilityDefinition,
): "character" | "item" | "location" | "action" | "song" | undefined {
  const cost = ability.cost ?? {};
  const discardCardType =
    typeof cost.discardCardType === "string"
      ? cost.discardCardType
      : typeof cost.discard?.cardType === "string"
        ? cost.discard.cardType
        : undefined;

  return discardCardType === "song" ||
    discardCardType === "character" ||
    discardCardType === "item" ||
    discardCardType === "location" ||
    discardCardType === "action"
    ? discardCardType
    : undefined;
}

function getDiscardCardNameRequirement(ability: ActivatedAbilityDefinition): string | undefined {
  const discardCardName = ability.cost?.discardCardName;
  return typeof discardCardName === "string" && discardCardName.length > 0
    ? discardCardName
    : undefined;
}

function matchesDiscardCostRequirements(
  definition: LorcanaCard | undefined,
  ability: ActivatedAbilityDefinition,
): boolean {
  if (!definition) {
    return false;
  }

  const requiredCardType = getDiscardCardTypeRequirement(ability);
  if (requiredCardType === "song") {
    if (
      definition.cardType !== "action" ||
      (definition as { actionSubtype?: unknown }).actionSubtype !== "song"
    ) {
      return false;
    }
  } else if (requiredCardType && definition.cardType !== requiredCardType) {
    return false;
  }

  const requiredName = getDiscardCardNameRequirement(ability);
  if (requiredName && !cardHasName(definition, requiredName)) {
    return false;
  }

  const requiredMinCost = ability.cost?.discardCardMinCost;
  if (typeof requiredMinCost === "number" && (definition.cost ?? 0) < requiredMinCost) {
    return false;
  }

  return true;
}

function getEligibleDiscardCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): CardInstanceId[] {
  return (
    ctx.framework.zones.getCards({
      zone: "hand",
      playerId: currentPlayer,
    }) as CardInstanceId[]
  ).filter((cardId) => matchesDiscardCostRequirements(getCardDefinition(ctx, cardId), ability));
}

function resolveDiscardCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): CardInstanceId[] {
  const requestedCosts = getRequestedDiscardCardCosts(ctx);
  if (requestedCosts.length > 0) {
    return requestedCosts;
  }

  const requiredCount = getRequiredDiscardCardCostCount(ability);
  if (requiredCount === 0) {
    return [];
  }

  if (ability.cost?.discardChosen === true) {
    return [];
  }

  return getEligibleDiscardCostCards(ctx, currentPlayer, ability).slice(0, requiredCount);
}

function validateBanishItemCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): RuntimeValidationResult {
  const requiredCount = getRequiredBanishItemCostCount(ability);
  const requestedCosts = getRequestedBanishItemCosts(ctx);

  if (requiredCount === 0) {
    if (requestedCosts.length > 0) {
      return createFailure(
        "Ability does not use banished item costs",
        "ABILITY_COST_SELECTION_UNEXPECTED",
      );
    }

    return { valid: true };
  }

  const eligibleCosts = getEligibleBanishItemCostCards(ctx, currentPlayer, ability, sourceCardId);
  if (eligibleCosts.length < requiredCount) {
    return createFailure(
      "Not enough eligible items in play to pay the banish cost",
      "ABILITY_COST_SELECTION_UNAVAILABLE",
    );
  }

  if (requestedCosts.length === 0) {
    if (eligibleCosts.length > requiredCount) {
      return createFailure(
        `Ability requires ${requiredCount} banish item cost selection${requiredCount === 1 ? "" : "s"}`,
        "ABILITY_COST_SELECTION_MISSING",
      );
    }

    return { valid: true };
  }

  if (requestedCosts.length !== requiredCount) {
    return createFailure(
      `Ability requires ${requiredCount} banish item cost selection${requiredCount === 1 ? "" : "s"}`,
      "ABILITY_COST_SELECTION_MISMATCH",
    );
  }

  if (new Set(requestedCosts).size !== requestedCosts.length) {
    return createFailure("Banished item costs must be unique", "ABILITY_COST_SELECTION_DUPLICATE");
  }

  const eligibleSet = new Set(eligibleCosts);
  for (const cardId of requestedCosts) {
    if (!eligibleSet.has(cardId)) {
      return createFailure(
        "Banished item cost must be one of your items in play",
        "ABILITY_COST_CARD_INVALID",
      );
    }
  }

  return { valid: true };
}

function validateBanishCharacterCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
  sourceCardId?: CardInstanceId,
): RuntimeValidationResult {
  const requiredCount = getRequiredBanishCharacterCostCount(ability);
  const requestedCosts = getRequestedBanishCharacterCosts(ctx);

  if (requiredCount === 0) {
    if (requestedCosts.length > 0) {
      return createFailure(
        "Ability does not use banished character costs",
        "ABILITY_COST_SELECTION_UNEXPECTED",
      );
    }

    return { valid: true };
  }

  const eligibleCosts = getEligibleBanishCharacterCostCards(
    ctx,
    currentPlayer,
    ability,
    sourceCardId,
  );
  if (eligibleCosts.length < requiredCount) {
    return createFailure(
      "Not enough eligible characters in play to pay the banish cost",
      "ABILITY_COST_SELECTION_UNAVAILABLE",
    );
  }

  if (requestedCosts.length === 0) {
    if (eligibleCosts.length > requiredCount) {
      return createFailure(
        `Ability requires ${requiredCount} banish character cost selection${requiredCount === 1 ? "" : "s"}`,
        "ABILITY_COST_SELECTION_MISSING",
      );
    }

    return { valid: true };
  }

  if (requestedCosts.length !== requiredCount) {
    return createFailure(
      `Ability requires ${requiredCount} banish character cost selection${requiredCount === 1 ? "" : "s"}`,
      "ABILITY_COST_SELECTION_MISMATCH",
    );
  }

  if (new Set(requestedCosts).size !== requestedCosts.length) {
    return createFailure(
      "Banished character costs must be unique",
      "ABILITY_COST_SELECTION_DUPLICATE",
    );
  }

  const eligibleSet = new Set(eligibleCosts);
  for (const cardId of requestedCosts) {
    if (!eligibleSet.has(cardId)) {
      return createFailure(
        "Banished character cost must be one of your characters in play",
        "ABILITY_COST_CARD_INVALID",
      );
    }
  }

  return { valid: true };
}

function validateExertCharacterCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): RuntimeValidationResult {
  const requiredCount = getRequiredExertCharacterCostCount(ability);
  const requestedCosts = getRequestedExertCharacterCosts(ctx);

  if (requiredCount === 0) {
    if (requestedCosts.length > 0) {
      return createFailure(
        "Ability does not use additional exerted character costs",
        "ABILITY_COST_SELECTION_UNEXPECTED",
      );
    }
    return { valid: true };
  }

  if (requestedCosts.length !== requiredCount) {
    return createFailure(
      `Ability requires ${requiredCount} exerted character cost selection${requiredCount === 1 ? "" : "s"}`,
      "ABILITY_COST_SELECTION_MISMATCH",
    );
  }

  if (new Set(requestedCosts).size !== requestedCosts.length) {
    return createFailure(
      "Additional exerted character costs must be unique",
      "ABILITY_COST_SELECTION_DUPLICATE",
    );
  }

  const controlledCardsInPlay = new Set(getControlledCardsInPlay(ctx, currentPlayer));
  for (const cardId of requestedCosts) {
    if (isExertedAsSource(ctx, ability, cardId)) {
      return createFailure(
        "The card whose ability is used can't be exerted twice for its cost",
        "ABILITY_COST_CARD_INVALID",
      );
    }
    if (!controlledCardsInPlay.has(cardId)) {
      return createFailure(
        "Additional exerted character cost must be one of your characters in play",
        "ABILITY_COST_CARD_NOT_CONTROLLED",
      );
    }

    const costCardDef = getCardDefinition(ctx, cardId);
    if (!costCardDef || costCardDef.cardType !== "character") {
      return createFailure(
        "Additional exerted character cost must be a character",
        "ABILITY_COST_CARD_TYPE_INVALID",
      );
    }

    // Check classification restriction if specified
    const requiredClassification = ability.cost?.exertCharactersClassification;
    if (requiredClassification) {
      const classifications = (costCardDef as { classifications?: string[] }).classifications ?? [];
      if (!classifications.includes(requiredClassification)) {
        return createFailure(
          `Exerted character cost must have the ${requiredClassification} classification`,
          "ABILITY_COST_CARD_CLASSIFICATION_INVALID",
        );
      }
    }

    // Check that the character is ready to be exerted
    const costCardMeta = ctx.cards.require(cardId).meta as LorcanaCardMeta | undefined;
    if (costCardMeta?.state === "exerted" || costCardMeta?.isDrying === true) {
      return createFailure(
        "Additional exerted character cost must be ready (not exerted)",
        "ABILITY_COST_CARD_NOT_READY",
      );
    }
  }

  return { valid: true };
}

function validateDiscardCardCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): RuntimeValidationResult {
  const requiredCount = getRequiredDiscardCardCostCount(ability);
  const requestedCosts = getRequestedDiscardCardCosts(ctx);

  if (requiredCount === 0) {
    if (requestedCosts.length > 0) {
      return createFailure(
        "Ability does not use discarded card costs",
        "ABILITY_COST_SELECTION_UNEXPECTED",
      );
    }
    return { valid: true };
  }

  const eligibleCosts = getEligibleDiscardCostCards(ctx, currentPlayer, ability);
  if (eligibleCosts.length < requiredCount) {
    return createFailure(
      "Not enough eligible cards in hand to pay the discard cost",
      "ABILITY_COST_SELECTION_UNAVAILABLE",
    );
  }

  if (requestedCosts.length === 0) {
    if (ability.cost?.discardChosen === true) {
      return createFailure(
        `Ability requires ${requiredCount} discard cost selection${requiredCount === 1 ? "" : "s"}`,
        "ABILITY_COST_SELECTION_MISSING",
      );
    }
    if (eligibleCosts.length > requiredCount) {
      return createFailure(
        `Ability requires ${requiredCount} discard cost selection${requiredCount === 1 ? "" : "s"}`,
        "ABILITY_COST_SELECTION_MISSING",
      );
    }
    return { valid: true };
  }

  if (requestedCosts.length !== requiredCount) {
    return createFailure(
      `Ability requires ${requiredCount} discard cost selection${requiredCount === 1 ? "" : "s"}`,
      "ABILITY_COST_SELECTION_MISMATCH",
    );
  }

  if (new Set(requestedCosts).size !== requestedCosts.length) {
    return createFailure("Discarded card costs must be unique", "ABILITY_COST_SELECTION_DUPLICATE");
  }

  const eligibleSet = new Set(eligibleCosts);
  for (const cardId of requestedCosts) {
    if (!eligibleSet.has(cardId)) {
      return createFailure(
        "Discarded card cost must be an eligible card from your hand",
        "ABILITY_COST_CARD_INVALID",
      );
    }
  }

  return { valid: true };
}

/**
 * "You may use the {E} abilities of your characters the turn they're played"
 * (Dumbo - Ninth Wonder of the Universe Coconut): only the {E} of the
 * character's own ability, never other exert costs.
 */
function canUseExertAbilitiesWhileDrying(
  ctx: ActivatedAbilityReadableContext,
  cardId: CardInstanceId,
): boolean {
  return getEffectsForCard(getOrBuildMoveRegistry(ctx), cardId, "restriction").some(
    (e) => e.payload.restriction === "can-use-exert-abilities-turn-played",
  );
}

function buildExertCostCards(
  ctx: ActivatedAbilityReadableContext,
  sourceCardId: CardInstanceId,
  sourceCardDef: LorcanaCard,
  ability: ActivatedAbilityDefinition,
): {
  cardId: CardInstanceId;
  cardType?: string;
  subject?: string;
}[] {
  const cost = ability.cost ?? {};
  const exertCards: {
    cardId: CardInstanceId;
    cardType?: string;
    subject?: string;
  }[] = [];

  if (cost.exert) {
    exertCards.push({
      cardId: sourceCardId,
      cardType: sourceCardDef.cardType,
      subject: "Source card",
      ...(sourceCardDef.cardType === "character" &&
      canUseExertAbilitiesWhileDrying(ctx, sourceCardId)
        ? { allowDrying: true }
        : {}),
    });
  }

  for (const cardId of getRequestedExertCharacterCosts(ctx)) {
    const costCardDef = getCardDefinition(ctx, cardId);
    exertCards.push({
      cardId,
      cardType: costCardDef?.cardType,
      subject: "Character cost",
    });
  }

  return exertCards;
}

function buildExertItemCostCards(
  ctx: ActivatedAbilityReadableContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): CardInstanceId[] {
  return resolveExertItemCostCards(ctx, currentPlayer, ability);
}

function getRevealCostCardNames(ctx: ActivatedAbilityReadableContext, cardId: string): string[] {
  const definition = getCardDefinition(ctx, cardId);
  return definition ? getCardNameVariants(definition) : [];
}

function validateRevealCardCostSelections(
  ctx: ActivatedAbilityValidationContext,
  currentPlayer: PlayerId,
  ability: ActivatedAbilityDefinition,
): RuntimeValidationResult {
  const count = Math.max(0, Math.floor(ability.cost?.revealCards ?? 0));
  const selected = ctx.args.costs?.revealCards ?? [];
  if (count === 0)
    return selected.length === 0
      ? { valid: true }
      : createFailure("Ability does not use a reveal cost", "ABILITY_COST_SELECTION_UNEXPECTED");
  const handCards = ctx.framework.zones.getCards({ zone: "hand", playerId: currentPlayer });
  const groups = getRevealCardCostCandidateGroups(
    handCards,
    count,
    ability.cost?.revealSameName === true,
    (id) => getRevealCostCardNames(ctx, id),
  );
  if (groups.length === 0)
    return createFailure(
      "Not enough eligible hand cards to pay the reveal cost",
      "ABILITY_COST_UNPAYABLE",
    );
  if (selected.length === 0)
    return createFailure("Choose cards to reveal", "ABILITY_COST_SELECTION_MISSING");
  if (selected.length !== count)
    return createFailure(`Reveal exactly ${count} hand cards`, "ABILITY_COST_SELECTION_MISMATCH");
  if (new Set(selected).size !== count)
    return createFailure("Revealed cost cards must be unique", "ABILITY_COST_SELECTION_DUPLICATE");
  if (!groups.some((group) => selected.every((id) => group.includes(id))))
    return createFailure(
      "Revealed cards must be eligible own hand cards with the required name",
      "ABILITY_COST_SELECTION_INVALID",
    );
  return { valid: true };
}

/** With a mode of "Choose one" already picked, only that mode's targets are legal. */
function getEffectOfChosenMode(
  effect: ActivatedAbilityDefinition["effect"],
  choiceIndex: number | undefined,
): ActivatedAbilityDefinition["effect"] {
  if ((effect?.type !== "or" && effect?.type !== "choice") || typeof choiceIndex !== "number") {
    return effect;
  }
  const modes = effect.options ?? (effect as { choices?: typeof effect.options }).choices;
  return (modes?.[choiceIndex] as ActivatedAbilityDefinition["effect"]) ?? effect;
}

function validateAbilityTargeting(
  ctx: ActivatedAbilityValidationContext,
  cardId: CardInstanceId,
  ability: ActivatedAbilityDefinition,
  targetsOverride?: readonly CardInstanceId[] | undefined,
): RuntimeValidationResult {
  const currentPlayer = ctx.framework.state.currentPlayer as PlayerId | undefined;
  if (!currentPlayer) {
    return createFailure("No active player", "PLAYER_CONTEXT_MISSING");
  }

  const analysis = analyzeEffectTargets(
    getEffectOfChosenMode(ability.effect, ctx.args.choiceIndex),
    currentPlayer,
    ctx,
    cardId,
  );
  const targets = targetsOverride ?? normalizeActivateAbilityTargets(ctx.args.targets);
  const selectionValidation = validateAndNormalizeTargetSelection(targets, analysis, {
    currentPlayer,
    ctx,
  });
  if (!selectionValidation.valid && selectionValidation.errorCode === "TOO_FEW_TARGETS") {
    if (
      analysis.requiresExplicitSelection ||
      analysis.allowsDeferredResolutionWithoutInitialSelection
    ) {
      return validateAndNormalizeTargetSelection(
        targets,
        allowPartialSelection(analysis, targets),
        {
          currentPlayer,
          ctx,
        },
      );
    }
  }
  if (!selectionValidation.valid) {
    return selectionValidation;
  }

  return { valid: true };
}

export const activateAbility: LorcanaMoveDefinition<"activateAbility"> = {
  validate: (ctx): RuntimeValidationResult => {
    const pendingFailure = validateNoPendingEffects(ctx, {
      actionLabel: "activate abilities",
    });
    if (pendingFailure) {
      return pendingFailure;
    }

    if (
      ctx.args.amount !== undefined &&
      (typeof ctx.args.amount !== "number" ||
        !Number.isInteger(ctx.args.amount) ||
        ctx.args.amount < 0)
    ) {
      return createFailure(
        "Ability amount must be a non-negative integer",
        "INVALID_ACTION_AMOUNT",
      );
    }

    const { cardId, abilityIndex } = ctx.args;
    const currentPlayer = ctx.framework.state.currentPlayer as PlayerId | undefined;
    if (!currentPlayer) {
      return createFailure("No active player", "PLAYER_CONTEXT_MISSING");
    }

    const controlledCardsInPlay = getControlledCardsInPlay(ctx, currentPlayer);
    const isCoconut =
      !controlledCardsInPlay.includes(cardId) &&
      getControlledCoconuts(ctx, currentPlayer).includes(cardId);
    if (!controlledCardsInPlay.includes(cardId) && !isCoconut) {
      return createFailure(
        "Card is not in your play zone",
        "ABILITY_CARD_NOT_CONTROLLED_OR_NOT_IN_PLAY",
      );
    }

    const cardDef = getCardDefinition(ctx, cardId);
    if (!cardDef) {
      return createFailure("Card definition not found", "CARD_NOT_FOUND");
    }

    const ability = getActivatedAbilityByIndex(
      ctx,
      cardId as CardInstanceId,
      cardDef,
      abilityIndex,
    );
    if (!ability) {
      return createFailure("Activated ability not found", "ABILITY_NOT_FOUND");
    }

    // A Coconut is outside the game: it can't be exerted or banished to pay a cost.
    if (isCoconut && (ability.cost?.exert || ability.cost?.banishSelf)) {
      return createFailure(
        "A Coconut can't be exerted or banished to pay a cost",
        "ABILITY_COST_UNAVAILABLE",
      );
    }

    if (ability.condition !== undefined) {
      // NOTE: this site previously stripped `_zonesPrivate` and the full zone
      // API from the framework before evaluation. The canonical builder passes
      // ctx.framework through unchanged, which only enables conditions to read
      // more accurate state (zone scoping, ownership lookups). No condition
      // observed here mutates state.
      const conditionCtx = buildConditionContext({
        ctx,
        playerId: currentPlayer,
        sourceCardId: cardId as CardInstanceId,
      });
      const conditionMet = evaluateCondition(ability.condition, conditionCtx);
      if (!conditionMet) {
        return createFailure("Ability condition not met", "ABILITY_CONDITION_NOT_MET");
      }
    }

    const cardMeta = (ctx.cards.require(cardId).meta ?? {}) as LorcanaCardMeta;
    const cost = ability.cost ?? {};

    if (
      isOncePerGame(ability) &&
      hasUsedOncePerGameAbility(
        ctx.G,
        currentPlayer,
        cardId,
        ability.id ?? `ability-${abilityIndex}`,
      )
    ) {
      return createFailure("Ability has already been used this game", "ABILITY_USES_EXHAUSTED");
    }

    const usesPerTurn = getUsesPerTurn(ability);
    if (usesPerTurn !== undefined) {
      const currentTurn = ctx.framework.state.status.turn ?? 1;
      const usageCount = getAbilityUsageCount(
        cardMeta,
        ability.id ?? `ability-${abilityIndex}`,
        currentTurn,
      );
      if (usageCount >= usesPerTurn) {
        return createFailure(
          "Ability has already been used the maximum times this turn",
          "ABILITY_USES_EXHAUSTED",
        );
      }
    }

    // CR 4.4.2: without the ink, or with the card exerted or drying, the ability can't be used,
    // so say that before asking which cards pay the rest of the cost.
    const costPayer = {
      framework: ctx.framework,
      cards: ctx.cards,
      playerId: currentPlayer,
      G: ctx.G as { inkDrops?: Record<string, number> },
    };
    const exertCostCards = buildExertCostCards(ctx, cardId as CardInstanceId, cardDef, ability);
    const ownCostValidation = validateBasicCost(
      costPayer,
      { ink: cost.ink, exertCards: exertCostCards.filter((card) => card.cardId === cardId) },
      { inkDrops: ctx.args.inkDrops },
    );
    if (!ownCostValidation.valid) {
      return ownCostValidation;
    }

    const costKeyValidation = validateCostKeys(ctx.args.costs);
    if (!costKeyValidation.valid) {
      return costKeyValidation;
    }

    const exertCharacterCostValidation = validateExertCharacterCostSelections(
      ctx,
      currentPlayer,
      ability,
    );
    if (!exertCharacterCostValidation.valid) {
      return exertCharacterCostValidation;
    }

    const exertItemCostValidation = validateExertItemCostSelections(ctx, currentPlayer, ability);
    if (!exertItemCostValidation.valid) {
      return exertItemCostValidation;
    }

    const banishItemCostValidation = validateBanishItemCostSelections(
      ctx,
      currentPlayer,
      ability,
      cardId as CardInstanceId,
    );
    if (!banishItemCostValidation.valid) {
      return banishItemCostValidation;
    }

    const banishCharacterCostValidation = validateBanishCharacterCostSelections(
      ctx,
      currentPlayer,
      ability,
      cardId as CardInstanceId,
    );
    if (!banishCharacterCostValidation.valid) {
      return banishCharacterCostValidation;
    }

    const discardCardCostValidation = validateDiscardCardCostSelections(
      ctx,
      currentPlayer,
      ability,
    );
    if (!discardCardCostValidation.valid) {
      return discardCardCostValidation;
    }

    const revealCostValidation = validateRevealCardCostSelections(ctx, currentPlayer, ability);
    if (!revealCostValidation.valid) return revealCostValidation;

    const costValidation = validateBasicCost(
      costPayer,
      { ink: cost.ink, exertCards: exertCostCards },
      { inkDrops: ctx.args.inkDrops },
    );
    if (!costValidation.valid) {
      return costValidation;
    }

    const slots = analyzeActivateAbilityEffectResolutionSlots(
      ability.effect,
      currentPlayer,
      ctx,
      cardId as CardInstanceId,
    );
    let effectiveTargets: CardInstanceId[] | undefined = ctx.args.targets
      ? normalizeActivateAbilityTargets(ctx.args.targets)
      : undefined;
    if (ctx.args.effectSelections) {
      const merged = mergeActivateAbilityEffectSelectionsToTargets(
        slots.map((s) => s.kind),
        ctx.args.effectSelections,
      );
      if (merged === undefined && slots.length > 0) {
        return createFailure(
          "Invalid effectSelections for this activated ability",
          "EFFECT_SELECTIONS_INVALID",
        );
      }
      if (merged !== undefined) {
        effectiveTargets = merged;
      }
    }

    // CR 4.4.3: the cost is paid before targets are chosen, so a card that banishes
    // itself or another card as the cost is gone by then.
    const banishedAsCost = [
      ...(cost.banishSelf ? [cardId] : []),
      ...resolveBanishCharacterCostCards(ctx, currentPlayer, ability, cardId as CardInstanceId),
      ...resolveBanishItemCostCards(ctx, currentPlayer, ability, cardId as CardInstanceId),
    ] as CardInstanceId[];
    if (banishedAsCost.some((paidId) => effectiveTargets?.includes(paidId))) {
      return createFailure("A card banished as the cost can't be chosen", "INVALID_ACTION_TARGET");
    }

    // Which targets are legal depends on the mode, so it is chosen first (CR 1.7.7).
    if (
      (ability.effect?.type === "or" || ability.effect?.type === "choice") &&
      ctx.args.choiceIndex === undefined &&
      (effectiveTargets?.length ?? 0) > 0
    ) {
      return createFailure("Choose a mode before its targets", "CHOICE_INDEX_REQUIRED");
    }

    const choiceValidation = validateInitialChoiceIndex(
      ctx as unknown as Parameters<typeof validateInitialChoiceIndex>[0],
      {
        playerId: currentPlayer,
        cardId: cardId as CardInstanceId,
        cardType: cardDef.cardType,
        costType: "free",
      },
      ability.effect,
      { choiceIndex: ctx.args.choiceIndex },
    );
    if (!choiceValidation.valid) {
      return choiceValidation;
    }

    const targetingValidation = validateAbilityTargeting(
      ctx,
      cardId as CardInstanceId,
      ability,
      effectiveTargets,
    );
    const playCardEffect = getTargetedPlayCardEffect(ability.effect, ctx.args.choiceIndex);
    if (!targetingValidation.valid) {
      return targetingValidation;
    }
    // "The same name as that character" is known only once the cost is paid, so
    // such an effect is checked by its resolution.
    if (!playCardEffect || isContextDependentPlayCardFilter(playCardEffect)) {
      return targetingValidation;
    }
    // Read-only use: the validator only inspects zones and card definitions.
    return validatePlayCardEffectSelection(
      ctx as unknown as Parameters<typeof validatePlayCardEffectSelection>[0],
      {
        playerId: currentPlayer,
        cardId: cardId as CardInstanceId,
        cardType: cardDef.cardType,
        costType: "free",
      },
      playCardEffect,
      {},
      effectiveTargets ?? [],
    );
  },

  execute: (ctx) => {
    const { cardId, abilityIndex } = ctx.args;
    const currentPlayer = (ctx.framework.state.currentPlayer ??
      ctx.playerId ??
      ctx.framework.state.priority.holder) as PlayerId | undefined;

    if (!currentPlayer) {
      throw new Error("activateAbility execution requires an active player");
    }

    const cardDef = getCardDefinition(ctx, cardId);
    if (!cardDef) {
      throw new Error(`Card definition not found for '${cardId}'`);
    }

    const ability = getActivatedAbilityByIndex(
      ctx,
      cardId as CardInstanceId,
      cardDef,
      abilityIndex,
    );
    if (!ability) {
      throw new Error(`Activated ability not found for '${cardId}'`);
    }

    const effectResolutionSlots = analyzeActivateAbilityEffectResolutionSlots(
      ability.effect,
      currentPlayer,
      ctx,
      cardId as CardInstanceId,
    );
    let targets: CardInstanceId[] | undefined = normalizeActivateAbilityTargets(ctx.args.targets);
    // The slots of the checked targets, not those next to other selections.
    let slottedTargets: SlottedTargetInput | undefined = isSlottedTargetInput(ctx.args.targets)
      ? ctx.args.targets
      : undefined;
    if (ctx.args.effectSelections) {
      const merged = mergeActivateAbilityEffectSelectionsToTargets(
        effectResolutionSlots.map((s) => s.kind),
        ctx.args.effectSelections,
      );
      if (merged !== undefined) {
        targets = merged;
        slottedTargets = undefined;
      }
    }

    const cost = ability.cost ?? {};
    const currentMeta = (ctx.cards.require(cardId).meta ?? {}) as LorcanaCardMeta;
    const { registry, projectionState } = buildStaticContexts(ctx);
    const banishItemCostCards = resolveBanishItemCostCards(
      ctx,
      currentPlayer,
      ability,
      cardId as CardInstanceId,
    );
    const banishCharacterCostCards = resolveBanishCharacterCostCards(
      ctx,
      currentPlayer,
      ability,
      cardId as CardInstanceId,
    );
    const discardCostCards = resolveDiscardCostCards(ctx, currentPlayer, ability);

    const exertItemCostCards = buildExertItemCostCards(ctx, currentPlayer, ability);

    // Pay basic costs (ink and exert)
    const allExertCards = [
      ...buildExertCostCards(ctx, cardId as CardInstanceId, cardDef, ability),
      ...exertItemCostCards.map((itemCardId) => ({
        cardId: itemCardId,
        cardType: getCardDefinition(ctx, itemCardId)?.cardType,
        subject: "Item cost",
      })),
    ];
    const payResult = payBasicCost(
      {
        framework: ctx.framework,
        cards: ctx.cards,
        playerId: currentPlayer,
        G: ctx.G as { inkDrops?: Record<string, number> },
      },
      {
        ink: cost.ink,
        exertCards: allExertCards,
      },
      { inkDrops: ctx.args.inkDrops },
    );
    if (!payResult.success) {
      throw new Error(`Failed to pay ability cost: ${payResult.error} (${payResult.errorCode})`);
    }

    const revealedCostCards = ctx.args.costs?.revealCards ?? [];
    if (revealedCostCards.length > 0) {
      ctx.framework.zones.reveal([...revealedCostCards], "all", {
        stateID: ctx.framework.state.stateID + 1,
      });
      for (const revealedCardId of revealedCostCards) {
        ctx.framework.log(
          createLorcanaLogProjection(
            "lorcana.outcome.revealedCard",
            { playerId: currentPlayer, revealedCardId },
            { mode: "PUBLIC" },
            "action",
          ),
        );
      }
    }

    const exertedCostCardIds = [...new Set(allExertCards.map((entry) => entry.cardId))];
    for (const exertedCardId of exertedCostCardIds) {
      emitTriggeredLorcanaEvent(
        ctx,
        "cardExerted",
        {
          cardId: exertedCardId,
          source: ability.name ?? ability.text ?? "activated ability",
          zone: ctx.framework.zones.getCardZone(exertedCardId)?.split(":")[0],
        },
        {
          event: "exert",
          subjectCardId: exertedCardId,
          triggerSourceCardId: cardId as CardInstanceId,
          playerId: ctx.framework.zones.getCardOwner(exertedCardId) as PlayerId | undefined,
        },
      );
    }

    discardCardsAsCost(ctx, currentPlayer, discardCostCards as CardInstanceId[]);

    for (const banishItemCardId of banishItemCostCards) {
      banishAsAbilityCost(ctx, {
        cardId: banishItemCardId,
        sourceId: cardId as CardInstanceId,
        playerId: currentPlayer,
      });
    }

    for (const banishCharacterCardId of banishCharacterCostCards) {
      const banishedCharacterDefinition = ctx.cards.getDefinition(banishCharacterCardId) as
        | LorcanaCard
        | undefined;
      const strengthBeforeBanish =
        banishedCharacterDefinition?.cardType === "character"
          ? getEffectiveStrength(
              banishedCharacterDefinition as any,
              projectionState,
              banishCharacterCardId,
              (id) => ctx.cards.getDefinition(id) as any,
              registry,
            )
          : undefined;
      banishAsAbilityCost(ctx, {
        cardId: banishCharacterCardId,
        sourceId: cardId as CardInstanceId,
        playerId: currentPlayer,
        strengthBeforeBanish,
      });
      recordBanishedCharacterThisTurn(ctx, banishCharacterCardId);
    }

    const currentTurn = ctx.framework.state.status.turn ?? 1;
    const abilityId = ability.id ?? `ability-${abilityIndex}`;
    const usageCount = getAbilityUsageCount(currentMeta, abilityId, currentTurn) + 1;
    if (isOncePerGame(ability)) {
      recordOncePerGameAbilityUse(ctx.G, currentPlayer, cardId, abilityId, currentTurn);
    }

    // Pay banish self cost
    if (cost.banishSelf) {
      const selfStrengthBeforeBanish =
        cardDef.cardType === "character"
          ? getEffectiveStrength(
              cardDef as any,
              projectionState,
              cardId as CardInstanceId,
              (id) => ctx.cards.getDefinition(id) as any,
              registry,
            )
          : undefined;
      banishAsAbilityCost(ctx, {
        cardId: cardId as CardInstanceId,
        sourceId: cardId as CardInstanceId,
        playerId: currentPlayer,
        strengthBeforeBanish: selfStrengthBeforeBanish,
      });
      recordBanishedCharacterThisTurn(ctx, cardId as CardInstanceId);
    } else {
      ctx.cards.patchMeta(cardId, {
        activatedAbilityUses: {
          ...currentMeta.activatedAbilityUses,
          [abilityId]: usageCount,
        },
        activatedAbilityUseTurns: {
          ...currentMeta.activatedAbilityUseTurns,
          [abilityId]: currentTurn,
        },
      });
    }

    const source = {
      playerId: currentPlayer,
      cardId: cardId as CardInstanceId,
      cardType: cardDef.cardType,
      costType: "free" as const,
      inkPaid: payResult.inkPaid > 0 ? payResult.inkPaid : undefined,
    };

    // Emit ability activated event and log entry
    emitTriggeredLorcanaEvent(ctx, "abilityActivated", {
      playerId: currentPlayer,
      cardId: cardId as CardInstanceId,
      abilityName: ability.name,
      abilityIndex: abilityIndex ?? 0,
      inkPaid: payResult.inkPaid > 0 ? payResult.inkPaid : undefined,
    });
    const paidDiscardIds = discardCostCards as CardInstanceId[];
    if (paidDiscardIds.length > 0) {
      ctx.framework.log(
        ability.name
          ? createLorcanaLogProjection(
              "lorcana.ability.activated.named.discardCost",
              {
                playerId: currentPlayer,
                cardId: cardId as CardInstanceId,
                abilityName: ability.name,
                discardCardIds: paidDiscardIds,
              },
              { mode: "PUBLIC" },
              "action",
            )
          : createLorcanaLogProjection(
              "lorcana.ability.activated.discardCost",
              {
                playerId: currentPlayer,
                cardId: cardId as CardInstanceId,
                discardCardIds: paidDiscardIds,
              },
              { mode: "PUBLIC" },
              "action",
            ),
      );
    } else {
      ctx.framework.log(
        ability.name
          ? createLorcanaLogProjection(
              "lorcana.ability.activated.named",
              {
                playerId: currentPlayer,
                cardId: cardId as CardInstanceId,
                abilityName: ability.name,
              },
              { mode: "PUBLIC" },
              "action",
            )
          : createLorcanaLogProjection(
              "lorcana.ability.activated",
              {
                playerId: currentPlayer,
                cardId: cardId as CardInstanceId,
              },
              { mode: "PUBLIC" },
              "action",
            ),
      );
    }

    const analysis = analyzeEffectTargets(
      getEffectOfChosenMode(ability.effect, ctx.args.choiceIndex),
      currentPlayer,
      ctx,
      cardId as CardInstanceId,
    );
    const normalizedSelection = validateAndNormalizeTargetSelection(targets, analysis, {
      currentPlayer,
      ctx,
    });
    const finalSelection =
      !normalizedSelection.valid && normalizedSelection.errorCode === "TOO_FEW_TARGETS"
        ? (() => {
            if (
              !analysis.requiresExplicitSelection &&
              !analysis.allowsDeferredResolutionWithoutInitialSelection
            ) {
              return normalizedSelection;
            }
            return validateAndNormalizeTargetSelection(
              targets,
              allowPartialSelection(analysis, targets),
              {
                currentPlayer,
                ctx,
              },
            );
          })()
        : normalizedSelection;
    if (!finalSelection.valid) {
      throw new Error(
        `Invalid ability targets: ${finalSelection.error} (${finalSelection.errorCode})`,
      );
    }

    const resolutionInput: ActionResolutionInput = {};
    const flattenedTargets = flattenNormalizedTargetSelection(finalSelection.selection);
    if (flattenedTargets) {
      resolutionInput.targets = flattenedTargets;
    }
    // Forward the original slotted input so slot-aware resolvers (move-damage,
    // move-to-location, etc.) can read targets by slot key instead of position.
    if (slottedTargets) {
      resolutionInput.slottedTargets = slottedTargets;
    }
    if (revealedCostCards.length > 0) {
      resolutionInput.eventSnapshot = {
        // "That name" is the name the revealed cards share (Hunny Mages + Piglet: Piglet).
        chosenCardId: cost.revealSameName
          ? getRevealedSameNameCard(revealedCostCards, (id) => getRevealCostCardNames(ctx, id))
          : revealedCostCards[0],
        revealedCardIds: [...revealedCostCards],
      };
    }
    if (banishCharacterCostCards.length > 0) {
      resolutionInput.eventSnapshot = {
        ...resolutionInput.eventSnapshot,
        chosenCardId: banishCharacterCostCards[0],
      };
    }
    if (discardCostCards.length > 0) {
      resolutionInput.eventSnapshot = {
        ...resolutionInput.eventSnapshot,
        discardedCardIds: discardCostCards,
      };
    }
    if (ctx.args.choiceIndex !== undefined) {
      resolutionInput.choiceIndex = ctx.args.choiceIndex;
    }
    if (ctx.args.amount !== undefined) {
      resolutionInput.amount = ctx.args.amount;
    }

    // Emit be-chosen events for targets of this activated ability
    emitBeChosenEvents(ctx, source, resolutionInput);

    const printedAbilityIndex = cardDef.abilities?.indexOf(ability) ?? -1;
    const result = resolveActionEffect(ctx, source, ability.effect, resolutionInput, {
      sourceAbilityIndex: printedAbilityIndex >= 0 ? printedAbilityIndex : undefined,
      allowPromptForExistingChosenTargets: true,
      allowSuspendWithZeroTargetCandidates: true,
    });
    if (result.status === "suspended") {
      return;
    }

    if (ability.name?.startsWith("Boost")) {
      queueTriggeredEvent(ctx, {
        event: "boost",
        playerId: currentPlayer,
        subjectCardId: cardId as CardInstanceId,
        triggerSourceCardId: cardId as CardInstanceId,
      });
    }

    flushTriggeredEventsToBag(ctx);
  },
};
