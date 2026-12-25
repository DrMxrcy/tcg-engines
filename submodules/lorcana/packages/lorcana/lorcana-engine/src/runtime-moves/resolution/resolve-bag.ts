import type { CardInstanceId, PlayerId, RuntimeValidationResult } from "#core";
import type {
  BagEffectEntry,
  CardPlayedPayload,
  PendingActionResolutionInput,
  TargetResolutionSelectionContext,
} from "../../types";
import { createLorcanaLogProjection, type LorcanaMoveDefinition } from "../../types";
import type { LogTargetId, ResolveBagCancelledCause } from "../../types/log-messages";
import { continuePendingChallengeResolution } from "../moves/core/challenge";
import { continuePendingTurnTransition } from "../moves/turn/pass-turn";
import {
  EARLY_SCRY_DESTINATIONS,
  isScryEffect,
  validateScrySelection,
} from "./action-effects/scry-effect";
import { resolveActionEffect } from "./action-effects/composed-effect-resolver";
import {
  getTargetedPlayCardEffect,
  validatePlayCardEffectSelection,
} from "./action-effects/play-card-effect";
import type { ActionResolutionInput } from "./action-effects/types";
import { evaluateActionCondition } from "./action-effects/action-condition-evaluator";
import {
  cloneActionResolutionInput,
  clearPendingActionChoice,
} from "./action-effects/pending-action-effects";
import {
  buildResolutionSelectionContext,
  startsWithDeckSearch,
  hasMode,
  isSelectableChoice,
} from "./action-effects/selection-context";
import { validateEarlyTargets } from "./early-targets";
import { unwrapTwoSeatChosenOpponent } from "./action-effects/chosen-opponent";
import {
  getCurrentSelectionInput,
  type SelectionTarget,
  withCurrentSelectionTargets,
} from "./action-effects/selection-state";
import {
  canResolveBagEffectByRestrictions,
  flushTriggeredEventsToBag,
  getBagItemsForCurrentResolver,
  getNextBagResolver,
  hasPendingBagItems,
  recordBagEffectResolution,
  removeBagEffect,
  updateBagEffectResolutionInput,
} from "../effects/triggered-abilities";
import {
  formatLorcanaPlayerLabel,
  getLorcanaCardName,
  traceLorcanaRuntimeStep,
} from "../../runtime-trace";
import {
  allowPartialSelection,
  analyzeEffectTargets,
  analyzeTargetSelectionAvailabilityFromAnalysis,
  analyzeResolutionRequirements,
  countExplicitTargetSelections,
  hasExplicitTargetSelectionInput,
  resolveTargetPlayerIds,
  type TargetAnalysis,
  validateAndNormalizeTargetSelection,
} from "../../targeting/runtime";
import { resolveTurnOwnerId } from "../../core/runtime/turn-owner";
import {
  flattenSlottedTargets,
  isSlottedTargetInput,
  type SlottedTargetInput,
} from "../../targeting/slotted-targets";
import { shouldSkipEffectWithNoValidTargets } from "../../targeting/runtime/optional-skip-analysis";

type ResolveBagValidationContext = Parameters<
  NonNullable<LorcanaMoveDefinition<"resolveBag">["validate"]>
>[0];

type ResolveBagExecutionContext = Parameters<LorcanaMoveDefinition<"resolveBag">["execute"]>[0];
type ResolveBagChooserContext = Pick<
  ResolveBagValidationContext,
  "cards" | "framework" | "playerId"
>;

type ResolveBagStatus = "completed" | "pending" | "skipped" | "cancelled";

function toLogTargetId(value: string): LogTargetId {
  return value as LogTargetId;
}

function normalizeResolveBagTargets(
  targets: ActionResolutionInput["currentTargets"] | ActionResolutionInput["targets"] | undefined,
): LogTargetId[] | undefined {
  if (typeof targets === "string") {
    return [toLogTargetId(targets)];
  }

  if (Array.isArray(targets)) {
    return targets
      .filter((target): target is string => typeof target === "string")
      .map(toLogTargetId);
  }

  return undefined;
}

function getBagTargetSelectionValidationInput(
  explicitTargets: ActionResolutionInput["targets"] | SlottedTargetInput,
  bagSelectionContext: TargetResolutionSelectionContext | undefined,
  effect: unknown,
  cardCandidateIds: readonly string[],
): ActionResolutionInput["targets"] | SlottedTargetInput {
  const hasFixedMoveDestination =
    bagSelectionContext?.kind === "target-selection" &&
    bagSelectionContext.expectedSlottedKind === "move-to-location" &&
    bagSelectionContext.targetDsl.length === 1;
  const effectHasFixedMoveDestination = effectContainsTriggerDestinationMoveToLocation(effect);

  if (hasFixedMoveDestination || effectHasFixedMoveDestination) {
    if (isSlottedTargetInput(explicitTargets) && explicitTargets.kind === "move-to-location") {
      const [targetDsl] =
        bagSelectionContext?.kind === "target-selection" ? bagSelectionContext.targetDsl : [];
      const cardTypes =
        targetDsl && typeof targetDsl === "object" && "cardTypes" in targetDsl
          ? targetDsl.cardTypes
          : undefined;
      if (Array.isArray(cardTypes) && cardTypes.includes("location")) {
        return explicitTargets.location.filter((target) =>
          cardCandidateIds.some((candidateId) => candidateId === target),
        ) as ActionResolutionInput["targets"];
      }

      return explicitTargets.subject.filter((target) =>
        cardCandidateIds.some((candidateId) => candidateId === target),
      ) as ActionResolutionInput["targets"];
    }

    if (Array.isArray(explicitTargets)) {
      return explicitTargets.filter((target) =>
        cardCandidateIds.some((candidateId) => candidateId === target),
      ) as ActionResolutionInput["targets"];
    }
  }

  return explicitTargets;
}

function movesItsSource(effect: unknown): boolean {
  if (typeof effect !== "object" || effect === null) return false;
  const { type, includeSelf } = effect as { type?: unknown; includeSelf?: unknown };
  return (
    (type === "move-to-location" && includeSelf === true) ||
    Object.values(effect).some(movesItsSource)
  );
}

/**
 * A trigger that moves a character fixes one end of the move. A client may name that end
 * too, but nothing else outside the candidates: execution moves every card it is given.
 */
function namesOnlyFixedMoveTargets(
  ctx: ResolveBagValidationContext,
  explicitTargets: ActionResolutionInput["targets"] | SlottedTargetInput,
  bagSelectionContext: TargetResolutionSelectionContext | undefined,
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
  cardCandidateIds: readonly string[],
): boolean {
  const checked = getBagTargetSelectionValidationInput(
    explicitTargets,
    bagSelectionContext,
    bagEffect.effect,
    cardCandidateIds,
  );
  if (checked === explicitTargets) return true;

  const { toZone, subjectCardId } = (bagEffect.resolutionInput?.eventSnapshot ?? {}) as {
    toZone?: unknown;
    subjectCardId?: unknown;
  };
  const isLocation = (cardId: unknown) =>
    ctx.cards.getDefinition(cardId as CardInstanceId)?.cardType === "location";
  const choosesLocation = cardCandidateIds.some(isLocation);
  const fixed = [
    typeof toZone === "string" && toZone.startsWith("location:")
      ? toZone.slice("location:".length)
      : undefined,
    subjectCardId,
    bagEffect.sourceId,
  ].filter((cardId) => cardId !== undefined && isLocation(cardId) !== choosesLocation);
  // "Move this character and up to 1 of your other characters": the source moves too.
  if (movesItsSource(bagEffect.effect)) fixed.push(bagEffect.sourceId);
  const submitted = isSlottedTargetInput(explicitTargets)
    ? flattenSlottedTargets(explicitTargets)
    : [explicitTargets].flat();
  return submitted.every(
    (target) => cardCandidateIds.includes(target as string) || fixed.includes(target),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function effectContainsTriggerDestinationMoveToLocation(effect: unknown): boolean {
  if (!isRecord(effect)) {
    return false;
  }

  if (effect.type === "move-to-location") {
    const location = effect.location;
    return (
      isRecord(location) &&
      (location.ref === "trigger-destination" || location.ref === "trigger-subject")
    );
  }

  const nestedEffect = effect.effect;
  if (nestedEffect && effectContainsTriggerDestinationMoveToLocation(nestedEffect)) {
    return true;
  }

  const steps = effect.steps;
  if (
    Array.isArray(steps) &&
    steps.some((step) => effectContainsTriggerDestinationMoveToLocation(step))
  ) {
    return true;
  }

  const options = effect.options;
  return (
    Array.isArray(options) &&
    options.some((option) => effectContainsTriggerDestinationMoveToLocation(option))
  );
}

function effectContainsOptional(effect: unknown): boolean {
  if (!effect || typeof effect !== "object" || Array.isArray(effect)) {
    return false;
  }

  const record = effect as Record<string, unknown>;
  if (record.type === "optional") {
    return true;
  }

  const nestedEffects = [
    ...(Array.isArray(record.steps) ? record.steps : []),
    ...(Array.isArray(record.effects) ? record.effects : []),
    record.effect,
    record.then,
    record.else,
    record.ifTrue,
    record.ifFalse,
  ];

  return nestedEffects.some(effectContainsOptional);
}

function effectContainsType(effect: unknown, type: string): boolean {
  if (!effect || typeof effect !== "object") {
    return false;
  }
  if (Array.isArray(effect)) {
    return effect.some((nested) => effectContainsType(nested, type));
  }

  const record = effect as Record<string, unknown>;
  if (record.type === type) {
    return true;
  }

  const nestedEffects = [
    ...(Array.isArray(record.steps) ? record.steps : []),
    ...(Array.isArray(record.effects) ? record.effects : []),
    record.effect,
    record.then,
    record.else,
    record.ifTrue,
    record.ifFalse,
  ];

  return nestedEffects.some((nested) => effectContainsType(nested, type));
}

function getResolveBagLogTargets(
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
  resolutionInput: ActionResolutionInput,
): LogTargetId[] {
  const selectedTargets =
    normalizeResolveBagTargets(getCurrentSelectionInput(resolutionInput)) ?? [];
  if (selectedTargets.length > 0) {
    return selectedTargets;
  }

  const chosenCardId = resolutionInput.eventSnapshot?.chosenCardId;
  if (typeof chosenCardId === "string" && effectContainsType(bagEffect.effect, "play-card")) {
    return normalizeResolveBagTargets(chosenCardId) ?? [];
  }

  return selectedTargets;
}

function logResolveBagMessage(
  ctx: ResolveBagExecutionContext,
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
  resolutionInput: ActionResolutionInput,
  status: ResolveBagStatus,
  cause?: ResolveBagCancelledCause,
): void {
  const common = {
    playerId: bagEffect.controllerId,
    sourceId: bagEffect.sourceId,
  };
  const abilityName = bagEffect.abilityName?.trim();
  const targets = getResolveBagLogTargets(bagEffect, resolutionInput);
  const playCardFromDiscardDetail =
    resolutionInput.effectType === "play-card" && resolutionInput.sourceZone === "discard"
      ? { effectType: "play-card" as const, sourceZone: "discard" as const }
      : {};

  const visibility = { mode: "PUBLIC" as const };
  const category = "action" as const;

  const projection = (() => {
    switch (status) {
      case "completed":
        if (abilityName && targets && targets.length > 0) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.completed.targets.named",
            {
              ...common,
              abilityName,
              targets,
              ...playCardFromDiscardDetail,
            },
            visibility,
            category,
          );
        }
        if (targets && targets.length > 0) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.completed.targets",
            {
              ...common,
              targets,
              ...playCardFromDiscardDetail,
            },
            visibility,
            category,
          );
        }
        if (abilityName) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.completed.named",
            {
              ...common,
              abilityName,
            },
            visibility,
            category,
          );
        }
        return createLorcanaLogProjection(
          "lorcana.bag.resolve.completed",
          common,
          visibility,
          category,
        );
      case "pending":
        if (abilityName && targets && targets.length > 0) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.pending.named.targets",
            {
              ...common,
              abilityName,
              targets,
            },
            visibility,
            category,
          );
        }
        if (abilityName) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.pending.named",
            {
              ...common,
              abilityName,
            },
            visibility,
            category,
          );
        }
        return createLorcanaLogProjection(
          "lorcana.bag.resolve.pending",
          common,
          visibility,
          category,
        );
      case "skipped":
        if (abilityName) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.skipped.named",
            {
              ...common,
              abilityName,
            },
            visibility,
            category,
          );
        }
        return createLorcanaLogProjection(
          "lorcana.bag.resolve.skipped",
          common,
          visibility,
          category,
        );
      case "cancelled":
        if (abilityName) {
          return createLorcanaLogProjection(
            "lorcana.bag.resolve.cancelled.named",
            {
              ...common,
              abilityName,
              cause: cause!,
            },
            visibility,
            category,
          );
        }
        return createLorcanaLogProjection(
          "lorcana.bag.resolve.cancelled",
          {
            ...common,
            cause: cause!,
          },
          visibility,
          category,
        );
      default:
        return assertNever(status);
    }
  })();

  ctx.framework.log(projection);
}

function restorePriorityToTurnPlayer(ctx: ResolveBagExecutionContext): void {
  const turnPlayer = resolveTurnOwnerId(ctx.framework.state, ctx.G);
  if (!turnPlayer || ctx.framework.state.currentPlayer === turnPlayer) {
    return;
  }

  if (typeof ctx.framework.priority?.setHolder === "function") {
    ctx.framework.priority.setHolder(turnPlayer);
  } else {
    (ctx.framework.state.priority as { holder?: PlayerId }).holder = turnPlayer;
  }
}

function settlePostBagResolution(ctx: ResolveBagExecutionContext): void {
  flushTriggeredEventsToBag(ctx);

  if (hasPendingBagItems(ctx)) {
    return;
  }

  ctx.G.triggeredAbilities.bag.lastResolvedPlayerId = undefined;
  if (ctx.framework.state.priority.pendingChoice || (ctx.G.pendingEffects?.length ?? 0) > 0) {
    return;
  }

  if (ctx.G.pendingTurnTransition) {
    continuePendingTurnTransition(ctx);
    return;
  }

  if (ctx.G.challengeState) {
    continuePendingChallengeResolution(ctx);
    if (
      !ctx.G.challengeState &&
      !hasPendingBagItems(ctx) &&
      !ctx.framework.state.priority.pendingChoice &&
      (ctx.G.pendingEffects?.length ?? 0) === 0
    ) {
      restorePriorityToTurnPlayer(ctx);
    }
    return;
  }

  restorePriorityToTurnPlayer(ctx);
}

function logResolveBagOptionalDecline(
  ctx: ResolveBagExecutionContext,
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
): void {
  const abilityName = bagEffect.abilityName?.trim();
  if (abilityName) {
    ctx.framework.log(
      createLorcanaLogProjection(
        "lorcana.effect.resolve.optionalSelection.rejected.named",
        { playerId: bagEffect.controllerId, sourceCardId: bagEffect.sourceId, abilityName },
        { mode: "PUBLIC" },
        "action",
      ),
    );
    return;
  }
  ctx.framework.log(
    createLorcanaLogProjection(
      "lorcana.effect.resolve.optionalSelection.rejected",
      {
        playerId: bagEffect.controllerId,
        sourceCardId: bagEffect.sourceId,
      },
      { mode: "PUBLIC" },
      "action",
    ),
  );
}

/**
 * The targets a player sent: `targets` plus any player named only in `playerTargets`.
 * Validation and execution read the same list, so nothing resolves without being checked.
 */
function getSubmittedTargets(
  params: unknown,
): ActionResolutionInput["targets"] | SlottedTargetInput {
  const { targets, playerTargets } = (params ?? {}) as {
    targets?: ActionResolutionInput["targets"] | SlottedTargetInput;
    playerTargets?: SelectionTarget | SelectionTarget[];
  };
  if (playerTargets === undefined || isSlottedTargetInput(targets)) {
    return targets;
  }
  const flat = targets === undefined ? [] : [targets].flat();
  return [...flat, ...[playerTargets].flat().filter((id) => !flat.includes(id))];
}

/** What a player may answer with. Everything else belongs to the stored trigger. */
const PLAYER_RESOLUTION_PARAMS = [
  "targets",
  "playerTargets",
  "amount",
  "namedCard",
  "resolveOptional",
  "enterPlayExerted",
  "choiceIndex",
  "destinations",
  "inkDrops",
  "preventAutoResolveTriggeredEffects",
] as const;

/**
 * The player's answers from the move's params. Event data and the chooser come
 * only from the stored trigger, so a client can't replace them.
 */
function getPlayerResolutionParams(params: unknown): Partial<ActionResolutionInput> {
  if (!params || typeof params !== "object") {
    return {};
  }
  const record = params as Record<string, unknown>;
  const answers = Object.fromEntries(
    PLAYER_RESOLUTION_PARAMS.filter((key) => key in record).map((key) => [key, record[key]]),
  ) as Partial<ActionResolutionInput>;
  // The slots name the same cards as the checked targets, by role.
  const { slottedTargets } = record;
  if (
    isSlottedTargetInput(slottedTargets) &&
    JSON.stringify(flattenSlottedTargets(slottedTargets)) ===
      JSON.stringify([record.targets].flat())
  ) {
    answers.slottedTargets = slottedTargets;
  }
  return answers;
}

function getBagEffect(
  ctx: ResolveBagValidationContext | ResolveBagExecutionContext,
  bagId: string,
) {
  return (ctx.G.triggeredAbilities.bag.items ?? []).find((entry) => entry.id === bagId);
}

/**
 * If the effect is a `conditional` effect, evaluate the condition using the
 * stored event snapshot and return the branch that will actually be executed
 * (then-branch if condition passes, else-branch if not). This allows the caller
 * to analyse resolution requirements only against the branch that will run,
 * preventing spurious "targets required" errors when the condition fails and no
 * targets are needed.
 *
 * For any other effect shape the original effect is returned unchanged.
 */
function resolveConditionalEffectBranch(
  effect: unknown,
  ctx: Parameters<typeof evaluateActionCondition>[1],
  cardPlayed: Parameters<typeof evaluateActionCondition>[2],
  resolutionInput: Parameters<typeof evaluateActionCondition>[3],
): unknown {
  if (
    typeof effect !== "object" ||
    effect === null ||
    (effect as Record<string, unknown>).type !== "conditional"
  ) {
    return effect;
  }

  const conditional = effect as Record<string, unknown>;
  const condition = conditional.condition as Parameters<typeof evaluateActionCondition>[0];
  const conditionMet = evaluateActionCondition(condition, ctx, cardPlayed, resolutionInput);

  const thenBranch = conditional.then ?? conditional.effect ?? conditional.ifTrue;
  const elseBranch = conditional.else ?? conditional.ifFalse;
  return conditionMet ? thenBranch : elseBranch;
}

function getDirectBagChooserId(
  ctx: ResolveBagChooserContext,
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
  effect: unknown,
): PlayerId | undefined {
  if (!effect || typeof effect !== "object" || Array.isArray(effect)) {
    return undefined;
  }

  const effectRecord = effect as {
    type?: unknown;
    from?: unknown;
    amount?: unknown;
    chosen?: unknown;
    random?: unknown;
    target?: unknown;
  };

  if (effectRecord.type !== "discard") {
    return undefined;
  }

  const fromZone = typeof effectRecord.from === "string" ? effectRecord.from : "hand";
  if (fromZone !== "hand") {
    return undefined;
  }

  if (effectRecord.amount === "all") {
    return undefined;
  }

  const requiresChoice = effectRecord.random !== true || effectRecord.chosen === true;
  if (!requiresChoice) {
    return undefined;
  }

  const targetedPlayerIds = resolveTargetPlayerIds(ctx, effectRecord.target, {
    controllerId: bagEffect.controllerId as PlayerId,
    sourceCardId: bagEffect.sourceId as CardInstanceId,
    eventSnapshot: (bagEffect.resolutionInput as ActionResolutionInput).eventSnapshot,
  });

  return targetedPlayerIds.length === 1 ? targetedPlayerIds[0] : undefined;
}

/**
 * The resolving player picks which of their triggers comes next (CR 7.7.4.2 and
 * 7.7.4.3). A player who has to choose for one of them may answer it directly
 * only when nothing is left to pick: it is the last one of the player whose turn
 * it is to resolve. Otherwise that player selects it first, which hands the
 * choice over as a pending effect.
 */
function isOnlyItemOfResolver(
  ctx: Parameters<typeof getNextBagResolver>[0],
  bagEffect: NonNullable<ReturnType<typeof getBagEffect>>,
): boolean {
  return (
    getNextBagResolver(ctx) === bagEffect.controllerId &&
    getBagItemsForCurrentResolver(ctx).length === 1
  );
}

export const resolveBag: LorcanaMoveDefinition<"resolveBag"> = {
  ignorePriority: true,

  validate: (ctx): RuntimeValidationResult => {
    const { bagId } = ctx.args;
    if (typeof bagId !== "string" || bagId.length === 0) {
      traceLorcanaRuntimeStep({
        kind: "move.validation.failed",
        moveId: "resolveBag",
        playerId: ctx.playerId,
        bagItemId: bagId,
        message: `${formatLorcanaPlayerLabel(ctx.playerId)} cannot execute move: resolveBag (RESOLVE_BAG_ID_REQUIRED)`,
        payload: {
          error: "resolveBag requires a valid bag id",
          errorCode: "RESOLVE_BAG_ID_REQUIRED",
        },
      });
      return {
        valid: false,
        error: "resolveBag requires a valid bag id",
        errorCode: "RESOLVE_BAG_ID_REQUIRED",
      };
    }

    const bagEffect = getBagEffect(ctx, bagId);
    if (!bagEffect) {
      traceLorcanaRuntimeStep({
        kind: "move.validation.failed",
        moveId: "resolveBag",
        playerId: ctx.playerId,
        bagItemId: bagId,
        message: `${formatLorcanaPlayerLabel(ctx.playerId)} cannot execute move: resolveBag (RESOLVE_BAG_NOT_FOUND)`,
        payload: {
          error: "Bag effect was not found",
          errorCode: "RESOLVE_BAG_NOT_FOUND",
        },
      });
      return {
        valid: false,
        error: "Bag effect was not found",
        errorCode: "RESOLVE_BAG_NOT_FOUND",
      };
    }

    const validationResolutionInput: ActionResolutionInput = {
      ...cloneActionResolutionInput(bagEffect.resolutionInput as ActionResolutionInput),
      ...getPlayerResolutionParams(ctx.args.params),
    } as ActionResolutionInput;
    const validationEffect = resolveConditionalEffectBranch(
      bagEffect.effect,
      ctx as unknown as Parameters<typeof evaluateActionCondition>[1],
      {
        ...bagEffect.cardPlayed,
        singerIds: bagEffect.cardPlayed.singerIds ? [...bagEffect.cardPlayed.singerIds] : undefined,
      },
      cloneActionResolutionInput(validationResolutionInput),
    );
    const directBagChooserId = getDirectBagChooserId(ctx, bagEffect, validationEffect);

    const resolver = getNextBagResolver(ctx);
    const isDirectBagChooser =
      directBagChooserId === ctx.playerId &&
      bagEffect.controllerId !== directBagChooserId &&
      isOnlyItemOfResolver(ctx, bagEffect);
    if (
      !isDirectBagChooser &&
      (!resolver || resolver !== ctx.playerId || bagEffect.controllerId !== resolver)
    ) {
      traceLorcanaRuntimeStep({
        kind: "move.validation.failed",
        moveId: "resolveBag",
        playerId: ctx.playerId,
        bagItemId: bagId,
        message: `${formatLorcanaPlayerLabel(ctx.playerId)} cannot execute move: resolveBag (RESOLVE_BAG_WRONG_PLAYER)`,
        payload: {
          error: "Only the active bag resolver may choose this effect",
          errorCode: "RESOLVE_BAG_WRONG_PLAYER",
        },
      });
      return {
        valid: false,
        error: "Only the active bag resolver may choose this effect",
        errorCode: "RESOLVE_BAG_WRONG_PLAYER",
      };
    }

    const params = ctx.args.params;
    if (
      params?.choiceIndex !== undefined &&
      (!Number.isInteger(params.choiceIndex) || params.choiceIndex < 0)
    ) {
      return {
        valid: false,
        error: "resolveBag choiceIndex must be a non-negative integer",
        errorCode: "INVALID_RESOLVE_BAG_CHOICE_INDEX",
      };
    }
    // A whole number outside the printed range is capped when the effect resolves.
    if (typeof params?.amount === "number" && !Number.isInteger(params.amount)) {
      return {
        valid: false,
        error: "resolveBag amount must be a whole number",
        errorCode: "INVALID_RESOLVE_BAG_AMOUNT",
      };
    }
    // For conditional effects, we must evaluate the condition before determining
    // resolution requirements. The branches of a conditional are only reachable
    // when the condition passes; requiring targets for the then-branch when the
    // condition will fail is incorrect and blocks auto-resolution.
    const effectForRequirements = validationEffect;
    const requirements = analyzeResolutionRequirements(effectForRequirements);
    const explicitTargets = getSubmittedTargets(params);
    const hasExplicitTargets = hasExplicitTargetSelectionInput(explicitTargets);
    const explicitTargetCount = countExplicitTargetSelections(explicitTargets);
    const sourceCardDefinition = ctx.cards.getDefinition(bagEffect.sourceId as CardInstanceId);
    if (params?.destinations !== undefined && !isScryEffect(effectForRequirements)) {
      return EARLY_SCRY_DESTINATIONS;
    }
    if (params?.destinations && isScryEffect(effectForRequirements)) {
      const amount = effectForRequirements.amount;
      const scryValidation = validateScrySelection(
        ctx,
        {
          cardId: bagEffect.sourceId as CardInstanceId,
          cardType: sourceCardDefinition?.cardType ?? "character",
          costType: "free",
          playerId: bagEffect.controllerId as PlayerId,
        },
        effectForRequirements,
        {
          scryAmount: typeof amount === "number" ? amount : undefined,
          selectedPlayerIds: resolveTargetPlayerIds(
            ctx,
            effectForRequirements.target ?? "CONTROLLER",
            {
              controllerId: bagEffect.controllerId as PlayerId,
              sourceCardId: bagEffect.sourceId as CardInstanceId,
            },
          ),
          destinations: params.destinations,
        },
      );
      if (!scryValidation.valid) return scryValidation;
    }
    const isAcceptingOptionalDeckSearch =
      params?.resolveOptional === true &&
      (bagEffect.effect as { type?: unknown } | null)?.type === "optional" &&
      startsWithDeckSearch((bagEffect.effect as { effect?: unknown }).effect);
    const selectionResolutionInput: PendingActionResolutionInput = {
      // An accepted optional deck search must build its inner hidden-zone
      // selection context before interpreting the submitted deck card as a
      // completed selection. Other optional effects keep their target set so
      // multi-step choices validate each submitted target.
      targets: isAcceptingOptionalDeckSearch
        ? undefined
        : (explicitTargets as PendingActionResolutionInput["targets"]),
      currentTargets: isAcceptingOptionalDeckSearch
        ? undefined
        : (explicitTargets as PendingActionResolutionInput["currentTargets"]),
      resolveOptional: params?.resolveOptional,
      enterPlayExerted: params?.enterPlayExerted,
      choiceIndex: params?.choiceIndex,
      namedCard: params?.namedCard,
      destinations: params?.destinations as PendingActionResolutionInput["destinations"],
    };
    const bagSelectionContext = buildResolutionSelectionContext({
      origin: "bag",
      requestId: bagEffect.id,
      sourceCardId: bagEffect.sourceId as CardInstanceId,
      chooserId: bagEffect.controllerId as PlayerId,
      cardPlayed: {
        cardId: bagEffect.sourceId as CardInstanceId,
        cardType: sourceCardDefinition?.cardType ?? "character",
        costType: "free",
        playerId: bagEffect.controllerId as PlayerId,
      },
      effect: bagEffect.effect,
      resolutionInput: selectionResolutionInput,
      ctx,
    });
    const choiceValidationContext =
      params?.choiceIndex === undefined
        ? undefined
        : buildResolutionSelectionContext({
            origin: "bag",
            requestId: bagEffect.id,
            sourceCardId: bagEffect.sourceId as CardInstanceId,
            chooserId: bagEffect.controllerId as PlayerId,
            cardPlayed: bagEffect.cardPlayed,
            effect: validationEffect,
            resolutionInput: { ...selectionResolutionInput, choiceIndex: undefined },
            ctx,
          });
    if (
      params?.choiceIndex !== undefined &&
      (!hasMode(validationEffect, params.choiceIndex) ||
        (choiceValidationContext?.kind === "choice-selection" &&
          !isSelectableChoice(
            choiceValidationContext.options,
            params.choiceIndex,
            validationEffect,
          )))
    ) {
      return {
        valid: false,
        error: "resolveBag choiceIndex must identify an available choice",
        errorCode: "INVALID_RESOLVE_BAG_CHOICE_INDEX",
      };
    }
    const isDecliningOptional =
      params?.resolveOptional === false &&
      (requirements.isOptional || effectContainsOptional(bagEffect.effect));
    const controllerId = bagEffect.controllerId as PlayerId;
    if (explicitTargetCount > 0 && !isDecliningOptional) {
      const modeTargets = validateEarlyTargets(
        ctx,
        {
          effect: validationEffect,
          // The player who has to choose may answer the trigger directly.
          chooserId: (ctx.playerId as PlayerId | undefined) ?? controllerId,
          controllerId,
          sourceCardId: bagEffect.sourceId as CardInstanceId,
          cardPlayed: bagEffect.cardPlayed as CardPlayedPayload,
          resolutionInput: bagEffect.resolutionInput as ActionResolutionInput | undefined,
        },
        { choiceIndex: params?.choiceIndex, targets: explicitTargets },
      );
      if (!modeTargets.valid) {
        return modeTargets;
      }
    }
    const effectRecord = bagEffect.effect as Record<string, unknown> | null;
    const playCardEffect = getTargetedPlayCardEffect(validationEffect, params?.choiceIndex);
    if (playCardEffect && explicitTargetCount > 0 && !isDecliningOptional) {
      // Read-only use: the validator only inspects zones and card definitions.
      const playCardValidation = validatePlayCardEffectSelection(
        ctx as unknown as Parameters<typeof validatePlayCardEffectSelection>[0],
        {
          ...(bagEffect.cardPlayed as CardPlayedPayload),
          playerId: controllerId,
          cardId: bagEffect.sourceId as CardInstanceId,
        },
        playCardEffect,
        // The stored input only: the move's own params must not supply the
        // event data or the chooser this check reads.
        (bagEffect.resolutionInput ?? {}) as ActionResolutionInput,
        (isSlottedTargetInput(explicitTargets)
          ? [...flattenSlottedTargets(explicitTargets)]
          : [explicitTargets].flat()) as CardInstanceId[],
      );
      if (!playCardValidation.valid) {
        return playCardValidation;
      }
    }
    const resolutionInput = bagEffect.resolutionInput as PendingActionResolutionInput | undefined;
    const effectForTargetAnalysis =
      effectRecord?.type === "or" && typeof resolutionInput?.choiceIndex === "number"
        ? ((effectRecord.options as unknown[] | undefined)?.[resolutionInput.choiceIndex] ??
          bagEffect.effect)
        : bagEffect.effect;
    const targetAnalysis = analyzeEffectTargets(
      effectForTargetAnalysis,
      controllerId,
      ctx,
      bagEffect.sourceId as CardInstanceId,
    );
    const currentSelectionAnalysis =
      bagSelectionContext?.kind === "target-selection" ||
      bagSelectionContext?.kind === "discard-choice"
        ? {
            ...targetAnalysis,
            // A hidden deck card is intentionally absent from the regular
            // target analysis. Only that context substitutes its candidates;
            // generic optional sequences can select targets for multiple
            // inner steps and must retain the aggregate analysis.
            ...(bagSelectionContext.allowedZones.includes("deck")
              ? {
                  cardCandidates: bagSelectionContext.cardCandidateIds,
                  playerCandidates: bagSelectionContext.playerCandidateIds,
                }
              : {}),
            minSelections: bagSelectionContext.minSelections,
            maxSelections: bagSelectionContext.maxSelections,
            ordered: bagSelectionContext.ordered,
          }
        : targetAnalysis;
    const targetAvailability = analyzeTargetSelectionAvailabilityFromAnalysis(
      effectForTargetAnalysis,
      currentSelectionAnalysis,
    );
    // For sequences, the whole-effect target analysis aggregates candidates from
    // ALL steps, which can mask that the current step has zero valid candidates.
    // Re-analyze the first step in isolation so shouldAutoRejectForNoValidTargets
    // reflects the step the player is actually resolving.
    // Similarly, for "or" effects with a chosen option, re-analyze just the chosen
    // option to properly validate targets against the constraints of that option.
    const firstStepEffect =
      effectRecord?.type === "sequence"
        ? ((effectRecord.steps as unknown[] | undefined)?.[0] ?? null)
        : null;
    const chosenOptionEffect =
      effectRecord?.type === "or" && typeof resolutionInput?.choiceIndex === "number"
        ? ((effectRecord.options as unknown[] | undefined)?.[resolutionInput.choiceIndex] ?? null)
        : null;
    const effectForAnalysis = chosenOptionEffect ?? firstStepEffect ?? bagEffect.effect;
    const shouldAutoRejectForNoValidTargets =
      (chosenOptionEffect != null || firstStepEffect != null) &&
      targetAvailability.shouldAutoRejectForNoValidTargets === false
        ? (() => {
            const isolatedAnalysis = analyzeEffectTargets(
              effectForAnalysis,
              controllerId,
              ctx,
              bagEffect.sourceId as CardInstanceId,
            );
            const isolatedSelectionAnalysis =
              bagSelectionContext?.kind === "target-selection" ||
              bagSelectionContext?.kind === "discard-choice"
                ? {
                    ...isolatedAnalysis,
                    minSelections: bagSelectionContext.minSelections,
                    maxSelections: bagSelectionContext.maxSelections,
                    ordered: bagSelectionContext.ordered,
                  }
                : isolatedAnalysis;
            return analyzeTargetSelectionAvailabilityFromAnalysis(
              effectForAnalysis,
              isolatedSelectionAnalysis,
            ).shouldAutoRejectForNoValidTargets;
          })()
        : targetAvailability.shouldAutoRejectForNoValidTargets;
    // Optional effects with zero valid candidates can never be meaningfully
    // accepted — the only coherent outcome is decline. Treat an empty-targets
    // submission as an implicit decline so the bag can drain instead of the
    // player being stuck clicking "Resolve triggered ability". The execute()
    // path forces resolveOptional=false in the same condition below.
    // Also short-circuit when the ability's intervening-if condition will
    // fail at resolution (CRD 6.2.7): execute() drains such effects at
    // line 800+, but the targets-required error would otherwise fire first.
    const abilityConditionWillFail =
      bagEffect.condition !== undefined &&
      bagEffect.condition !== null &&
      !evaluateActionCondition(
        bagEffect.condition as Parameters<typeof evaluateActionCondition>[0],
        ctx as unknown as Parameters<typeof evaluateActionCondition>[1],
        // Source-relative conditions (`has-card-under`, controller-scoped
        // "you") anchor to the ability source's own payload...
        bagEffect.cardPlayed as CardPlayedPayload,
        validationResolutionInput,
        // ...while "that card"-scoped conditions (played-card-name etc.) read
        // the play-event subject, not the observing card.
        bagEffect.eventCardPlayed as CardPlayedPayload | undefined,
      );
    const optionalWithNoCandidates =
      requirements.isOptional &&
      requirements.requiresExplicitTargetSelection &&
      targetAvailability.candidateCount === 0;
    if (
      requirements.requiresExplicitTargetSelection &&
      !requirements.allowsExplicitEmptyTargetSelection &&
      hasExplicitTargets &&
      explicitTargetCount === 0 &&
      !isDecliningOptional &&
      !shouldAutoRejectForNoValidTargets &&
      !optionalWithNoCandidates &&
      !abilityConditionWillFail
    ) {
      console.warn("[resolveBag] RESOLVE_BAG_TARGETS_REQUIRED", {
        bagId,
        playerId: ctx.playerId,
        sourceCardId: bagEffect.sourceId,
        effectType: (bagEffect.effect as { type?: unknown } | null)?.type,
        params,
        explicitTargets,
        explicitTargetCount,
        hasExplicitTargets,
        requirements,
        isDecliningOptional,
        shouldAutoRejectForNoValidTargets,
      });
      traceLorcanaRuntimeStep({
        kind: "move.validation.failed",
        moveId: "resolveBag",
        playerId: ctx.playerId,
        bagItemId: bagId,
        message: `${formatLorcanaPlayerLabel(ctx.playerId)} cannot execute move: resolveBag (RESOLVE_BAG_TARGETS_REQUIRED)`,
        payload: {
          error: "resolveBag requires at least 1 explicit target for this effect",
          errorCode: "RESOLVE_BAG_TARGETS_REQUIRED",
          explicitTargetCount,
        },
      });
      return {
        valid: false,
        error: "resolveBag requires at least 1 explicit target for this effect",
        errorCode: "RESOLVE_BAG_TARGETS_REQUIRED",
      };
    }

    // When bagSelectionContext is undefined, the provided targets are destined for
    // a nested inner step (e.g. the first step of an optional→sequence). The
    // full-effect targetAnalysis would incorrectly require targets for ALL steps.
    // Relax the minimum count to just the explicit target count, but still
    // validate each target's legality so invalid targets (wrong classification,
    // Ward restriction, strength filter, etc.) are still rejected.
    const targetSelectionContext =
      bagSelectionContext?.kind === "target-selection" ? bagSelectionContext : undefined;
    const selectionContextAnalysis: TargetAnalysis | undefined = targetSelectionContext
      ? {
          ...currentSelectionAnalysis,
          targetDsl: [...targetSelectionContext.targetDsl],
          cardCandidates: [...targetSelectionContext.cardCandidateIds],
          playerCandidates: [...targetSelectionContext.playerCandidateIds],
          allowedZones: [...targetSelectionContext.allowedZones],
          minSelections: targetSelectionContext.minSelections,
          maxSelections: targetSelectionContext.maxSelections,
          declaredMaxSelections: targetSelectionContext.declaredMaxSelections,
          requiresExplicitSelection:
            targetSelectionContext.minSelections > 0 ||
            targetSelectionContext.maxSelections > 0 ||
            targetSelectionContext.cardCandidateIds.length > 0 ||
            targetSelectionContext.playerCandidateIds.length > 0,
        }
      : undefined;
    const relaxTargetCount = bagSelectionContext === undefined;
    const selectionAnalysisForValidation =
      selectionContextAnalysis ??
      (relaxTargetCount
        ? {
            ...allowPartialSelection(currentSelectionAnalysis, explicitTargets),
            minSelections: explicitTargetCount,
          }
        : currentSelectionAnalysis);
    // Declining the whole ability ends it. Declining a "may" inside it does not: the rest
    // still resolves with these targets, so they are checked, however few they are.
    const isDecliningWholeEffect = isDecliningOptional && effectRecord?.type === "optional";
    if (hasExplicitTargets && explicitTargets !== undefined && !isDecliningWholeEffect) {
      const promptCandidateIds =
        targetSelectionContext?.cardCandidateIds ?? currentSelectionAnalysis.cardCandidates;
      if (
        !namesOnlyFixedMoveTargets(
          ctx,
          explicitTargets,
          targetSelectionContext,
          bagEffect,
          promptCandidateIds,
        )
      ) {
        return {
          valid: false,
          error: "This move's destination or character is fixed by the trigger",
          errorCode: "INVALID_ACTION_TARGET",
        };
      }
      const validationTargets = getBagTargetSelectionValidationInput(
        explicitTargets,
        targetSelectionContext,
        bagEffect.effect,
        promptCandidateIds,
      );
      if (
        validationTargets !== explicitTargets &&
        !isDecliningOptional &&
        currentSelectionAnalysis.minSelections > 0 &&
        promptCandidateIds.length > 0 &&
        countExplicitTargetSelections(validationTargets) === 0
      ) {
        return {
          valid: false,
          error: "Choose what to move, not only the end the trigger fixes",
          errorCode: "TOO_FEW_TARGETS",
        };
      }
      const targetSelectionAnalysisForValidation =
        validationTargets !== explicitTargets || isDecliningOptional
          ? {
              ...selectionAnalysisForValidation,
              minSelections: Math.min(
                selectionAnalysisForValidation.minSelections,
                countExplicitTargetSelections(validationTargets),
              ),
            }
          : selectionAnalysisForValidation;
      const selectionValidation = validateAndNormalizeTargetSelection(
        validationTargets,
        targetSelectionAnalysisForValidation,
        {
          currentPlayer: controllerId,
          ctx,
          sourceCardId: bagEffect.sourceId,
          movementTargetDsl:
            targetSelectionContext?.expectedSlottedKind === "move-to-location"
              ? targetSelectionContext.targetDsl
              : undefined,
        },
      );
      const normalizedSelection =
        !selectionValidation.valid &&
        selectionValidation.errorCode === "TOO_FEW_TARGETS" &&
        (shouldAutoRejectForNoValidTargets || optionalWithNoCandidates || abilityConditionWillFail)
          ? validateAndNormalizeTargetSelection(
              validationTargets,
              {
                ...targetSelectionAnalysisForValidation,
                minSelections: 0,
              },
              {
                currentPlayer: controllerId,
                ctx,
              },
            )
          : selectionValidation;
      if (!normalizedSelection.valid) {
        console.warn("[resolveBag] target validation failed", {
          bagId,
          playerId: ctx.playerId,
          sourceCardId: bagEffect.sourceId,
          effectType: (bagEffect.effect as { type?: unknown } | null)?.type,
          errorCode: normalizedSelection.errorCode,
          error: normalizedSelection.error,
          explicitTargets,
          analysis: {
            cardCandidates: selectionAnalysisForValidation.cardCandidates,
            playerCandidates: selectionAnalysisForValidation.playerCandidates,
            minSelections: selectionAnalysisForValidation.minSelections,
            maxSelections: selectionAnalysisForValidation.maxSelections,
            allowDuplicateTargets: selectionAnalysisForValidation.allowDuplicateTargets,
          },
        });
        traceLorcanaRuntimeStep({
          kind: "move.validation.failed",
          moveId: "resolveBag",
          playerId: ctx.playerId,
          bagItemId: bagId,
          message: `${formatLorcanaPlayerLabel(ctx.playerId)} cannot execute move: resolveBag (${normalizedSelection.errorCode ?? "INVALID_BAG_TARGETS"})`,
          payload: {
            error: normalizedSelection.error ?? "Bag effect target selection is invalid",
            errorCode: normalizedSelection.errorCode ?? "INVALID_BAG_TARGETS",
          },
        });
        return {
          valid: false,
          error: normalizedSelection.error ?? "Bag effect target selection is invalid",
          errorCode: normalizedSelection.errorCode ?? "INVALID_BAG_TARGETS",
        };
      }
    }

    return { valid: true };
  },

  execute: (ctx) => {
    const { bagId } = ctx.args;

    // Multi-step resolution: check if this is a partial input that advances the
    // selection state (e.g. accepting an optional effect that still needs target
    // selection). If so, update the bag item's resolutionInput and return early
    // so the next board projection presents the next selection context.
    // Multi-step resolution: when the caller provides partial selection input
    // (e.g. only resolveOptional without targets, or only choiceIndex), check
    // whether the effect still needs more selection steps. If so, update the bag
    // item's resolutionInput in place and return early so the next board projection
    // presents the next selection context.
    // Only enter this path when:
    //  1. Targets are NOT provided (direct target submission uses the full path)
    //  2. At least one intermediate selection field IS provided
    const params = ctx.args.params;
    const hasProvidedTargets = params?.targets !== undefined;
    const hasIntermediateInput =
      typeof params?.resolveOptional === "boolean" ||
      typeof params?.enterPlayExerted === "boolean" ||
      typeof params?.choiceIndex === "number" ||
      typeof params?.namedCard === "string" ||
      params?.destinations !== undefined;
    const bagEntry = !hasProvidedTargets && hasIntermediateInput ? getBagEffect(ctx, bagId) : null;
    if (bagEntry && params) {
      const mergedResolutionInput: PendingActionResolutionInput = {
        ...(bagEntry.resolutionInput as PendingActionResolutionInput),
      };
      if (typeof params.resolveOptional === "boolean") {
        mergedResolutionInput.resolveOptional = params.resolveOptional;
      }
      if (typeof params.enterPlayExerted === "boolean") {
        mergedResolutionInput.enterPlayExerted = params.enterPlayExerted;
      }
      if (typeof params.choiceIndex === "number") {
        mergedResolutionInput.choiceIndex = params.choiceIndex;
      }
      if (typeof params.namedCard === "string") {
        mergedResolutionInput.namedCard = params.namedCard;
      }
      if (params.destinations !== undefined) {
        mergedResolutionInput.destinations =
          params.destinations as PendingActionResolutionInput["destinations"];
      }
      const nextSelectionContext = buildResolutionSelectionContext({
        origin: "bag",
        requestId: bagEntry.id,
        sourceCardId: bagEntry.sourceId as CardInstanceId,
        chooserId: bagEntry.chooserId as PlayerId,
        cardPlayed: bagEntry.cardPlayed,
        effect: bagEntry.effect,
        resolutionInput: mergedResolutionInput,
        ctx,
      });

      // Only advance if the effect truly requires explicit target selection AND
      // the optional decision (if any) has NOT yet been made. Once resolveOptional
      // is committed (true), the bag must execute immediately so the effect resolver
      // can create pending effects for any required target selection. Advancing bag
      // state after accepting an optional breaks the pending-effect target flow used
      // by most triggered abilities (e.g. "you may remove damage from chosen character").
      // A top-level decision has been made when:
      // - resolveOptional was set to true (optional accepted), or
      // - choiceIndex was provided (choice/or effect resolved)
      // In either case, execute the bag immediately so the effect resolver
      // can create pending effects for any remaining target selection.
      const isAcceptingOptional = mergedResolutionInput.resolveOptional === true;
      const hasResolvedChoice = typeof mergedResolutionInput.choiceIndex === "number";
      const mergedRequirements = analyzeResolutionRequirements(bagEntry.effect);
      // When accepting an optional that wraps a play-card effect, the
      // player must select which card to play before the bag executes.
      // play-card from hand or discard does not use the pending-effect suspension path, so
      // we advance the bag state here to show the card picker to the player.
      // Use targetDsl.length === 0 to identify play-card contexts: buildPlayCardSelectionContext
      // always returns targetDsl: [] while other card-targeting effects (put-into-inkwell, etc.)
      // return a non-empty targetDsl and DO use the pending-effect suspension path.
      const playCardCandidateCount =
        nextSelectionContext?.kind === "target-selection"
          ? ((nextSelectionContext.cardCandidateIds as unknown[] | undefined)?.length ?? 0)
          : 0;
      const hasPlayCardEntryModeChoice =
        nextSelectionContext?.kind === "target-selection" &&
        ((nextSelectionContext.playCardEntryModeCandidateIds as unknown[] | undefined)?.length ??
          0) > 0;
      const eventSnapshot = (mergedResolutionInput.eventSnapshot ?? {}) as Record<string, unknown>;
      const isAutoDrainedAfterDraw = typeof eventSnapshot.drawnCount === "number";
      const isAcceptingOptionalWithPlayCardSelection =
        isAcceptingOptional &&
        nextSelectionContext?.kind === "target-selection" &&
        ((nextSelectionContext.allowedZones as string[] | undefined)?.includes("hand") === true ||
          (nextSelectionContext.allowedZones as string[] | undefined)?.includes("discard") ===
            true ||
          (nextSelectionContext.allowedZones as string[] | undefined)?.includes("inkwell") ===
            true) &&
        (nextSelectionContext.targetDsl as unknown[])?.length === 0 &&
        (playCardCandidateCount !== 1 || hasPlayCardEntryModeChoice || !isAutoDrainedAfterDraw);
      const shouldAdvance =
        nextSelectionContext &&
        (mergedRequirements.requiresExplicitTargetSelection ||
          isAcceptingOptionalWithPlayCardSelection) &&
        (!isAcceptingOptional || isAcceptingOptionalWithPlayCardSelection) &&
        !hasResolvedChoice;
      if (shouldAdvance) {
        // There's still more input needed — advance the bag item's state
        // without executing the effect.
        updateBagEffectResolutionInput(ctx, bagId, mergedResolutionInput);
        traceLorcanaRuntimeStep({
          kind: "bag.effect.resolution.advanced",
          moveId: "resolveBag",
          playerId: bagEntry.controllerId,
          bagItemId: bagId,
          cardId: bagEntry.sourceId,
          cardName: getLorcanaCardName(bagEntry.sourceId, (cardId) =>
            ctx.cards.getDefinition(cardId),
          ),
          message: "Bag effect selection advanced to next step",
        });
        logResolveBagMessage(
          ctx,
          bagEntry,
          mergedResolutionInput as ActionResolutionInput,
          "pending",
        );
        return;
      }
    }

    const bagEffect = getBagEffect(ctx, bagId) as BagEffectEntry | undefined;
    if (!bagEffect) {
      throw new Error(`Bag effect '${bagId}' was not found during execution`);
    }

    const sourceCardName = getLorcanaCardName(bagEffect.sourceId, (cardId) =>
      ctx.cards.getDefinition(cardId),
    );
    traceLorcanaRuntimeStep({
      kind: "bag.effect.selected",
      moveId: "resolveBag",
      playerId: bagEffect.controllerId,
      bagItemId: bagId,
      cardId: bagEffect.sourceId,
      cardName: sourceCardName,
      message: "Bag effect selected",
      payload: {
        controllerId: bagEffect.controllerId,
      },
    });

    ctx.G.triggeredAbilities.bag.lastResolvedPlayerId = bagEffect.controllerId;

    const resolutionInput: ActionResolutionInput = {
      ...cloneActionResolutionInput(bagEffect.resolutionInput as ActionResolutionInput),
      ...getPlayerResolutionParams(ctx.args.params),
    } as ActionResolutionInput;

    // When executing a bag effect for an optional triggered ability, treat any
    // non-explicit-decline as acceptance. The player chose to call resolveBag
    // (rather than decline), so absence of resolveOptional = implicit accept.
    // Only explicit resolveOptional: false declines the optional.
    // Exception: if the optional has zero valid candidates AND no targets were
    // submitted, force decline — the player cannot meaningfully accept, and
    // validate() lets this through specifically so we can drain here.
    //
    // Only apply auto-accept when the top-level bag effect IS optional.
    // A sequence that contains a nested optional (e.g. "draw, then you may
    // play a character for free") must NOT inherit resolveOptional here —
    // the optional step will create its own pending-effect prompt after
    // preceding steps (like draw) have completed.
    const effectRequirements = analyzeResolutionRequirements(bagEffect.effect);
    // A two-seat "chosen opponent" wrapper is its child, as printed.
    const topLevelEffect = unwrapTwoSeatChosenOpponent(
      bagEffect.effect,
      ctx.framework.state.playerIds,
    );
    const topLevelType = (topLevelEffect as Record<string, unknown> | null)?.type as
      | string
      | undefined;
    if (
      topLevelType !== "sequence" &&
      effectRequirements.isOptional &&
      resolutionInput.resolveOptional !== false
    ) {
      const executeRawTargets = ctx.args.params?.targets;
      const executeTargetCount = countExplicitTargetSelections(executeRawTargets);
      const executeTargetAnalysis = analyzeEffectTargets(
        bagEffect.effect,
        bagEffect.controllerId as PlayerId,
        ctx,
        bagEffect.sourceId as CardInstanceId,
      );
      const executeCandidateCount =
        executeTargetAnalysis.cardCandidates.length + executeTargetAnalysis.playerCandidates.length;
      // Only auto-decline when the player EXPLICITLY submitted empty targets
      // (targets: []). Undefined targets means the player is accepting without
      // a target picker (e.g. sequence where the first step synthesizes input),
      // and we must preserve the existing auto-accept behavior.
      if (
        shouldSkipEffectWithNoValidTargets(
          bagEffect.effect,
          bagEffect.controllerId as PlayerId,
          ctx,
          bagEffect.sourceId as CardInstanceId,
          "bag-decision",
          bagEffect.resolutionInput?.eventSnapshot,
        ) ||
        (effectRequirements.requiresExplicitTargetSelection &&
          executeRawTargets !== undefined &&
          executeTargetCount === 0 &&
          executeCandidateCount === 0)
      ) {
        (resolutionInput as Record<string, unknown>).resolveOptional = false;
      } else {
        (resolutionInput as Record<string, unknown>).resolveOptional = true;
      }
    }
    // Only short-circuit a pure top-level optional decline. Wrappers such as
    // for-each / for-each-opponent host independent mays (e.g. Queen's Castle
    // "for each character here, you may draw") — declining the first iteration
    // must still run the remaining iterations, not remove the bag item entirely.
    if (topLevelType === "optional" && resolutionInput.resolveOptional === false) {
      logResolveBagOptionalDecline(ctx, bagEffect);
      // CR 6.1.1 and 6.1.13.2: declining does not fully resolve the ability.
      removeBagEffect(ctx, bagId);
      traceLorcanaRuntimeStep({
        kind: "bag.effect.resolution.completed",
        moveId: "resolveBag",
        playerId: bagEffect.controllerId,
        bagItemId: bagId,
        cardId: bagEffect.sourceId,
        cardName: sourceCardName,
        message: "Effect resolution completes (optional declined)",
      });
      settlePostBagResolution(ctx);
      return;
    }

    // For a sequence whose first step(s) contain an optional, auto-accept the
    // optional when the player submitted explicit targets. The bag call implies
    // acceptance; the targets prove the player intended to proceed with the
    // optional step. Without this, sequences like `optional { banish(own) }` →
    // `conditional { if-you-do: opponent banishes }` never propagate the accept.
    // Note: sequences where the optional is a *later* step (e.g. draw → optional
    // play-card) do NOT supply targets to the bag call, so `hasProvidedTargets`
    // is false and this block is skipped — those sequences get their own pending
    // prompt after the preceding steps resolve.
    if (
      topLevelType === "sequence" &&
      effectRequirements.isOptional &&
      hasProvidedTargets &&
      resolutionInput.resolveOptional !== false
    ) {
      (resolutionInput as Record<string, unknown>).resolveOptional = true;
    }

    const rawTargets = getSubmittedTargets(ctx.args.params);
    if (isSlottedTargetInput(rawTargets)) {
      resolutionInput.slottedTargets = rawTargets;
    }
    const submittedTargets: SelectionTarget[] =
      rawTargets !== undefined
        ? isSlottedTargetInput(rawTargets)
          ? flattenSlottedTargets(rawTargets).filter(
              (target): target is SelectionTarget => typeof target === "string",
            )
          : Array.isArray(rawTargets)
            ? rawTargets.filter((target): target is SelectionTarget => typeof target === "string")
            : typeof rawTargets === "string"
              ? [rawTargets]
              : []
        : [];
    if (submittedTargets.length > 0) {
      const nextResolutionInput = withCurrentSelectionTargets(resolutionInput, submittedTargets);
      Object.assign(resolutionInput, nextResolutionInput);
    } else if (rawTargets !== undefined && effectRequirements.allowsExplicitEmptyTargetSelection) {
      // The player explicitly submitted `targets: []` for an "up to N" effect.
      // Mark the resolution so downstream target-selection steps (including
      // staged sequence steps that reference the same selection) treat the
      // empty selection as committed and do not re-suspend into an identical
      // picker. Mirrors the equivalent logic in resolveEffect.
      resolutionInput.targetSelectionResolved = true;
    }
    const shouldAttemptResolution = canResolveBagEffectByRestrictions(ctx, bagEffect);

    if (shouldAttemptResolution) {
      const shouldResolve =
        !bagEffect.condition ||
        evaluateActionCondition(
          bagEffect.condition,
          ctx,
          // Source-relative conditions anchor to the ability source's own
          // payload (see abilityConditionWillFail above)...
          bagEffect.cardPlayed as CardPlayedPayload,
          resolutionInput,
          // ...while "that card"-scoped conditions read the play-event
          // subject (e.g. the song), not the observing card.
          bagEffect.eventCardPlayed as CardPlayedPayload | undefined,
        );
      if (!shouldResolve) {
        removeBagEffect(ctx, bagId);
        traceLorcanaRuntimeStep({
          kind: "bag.effect.skipped",
          moveId: "resolveBag",
          playerId: bagEffect.controllerId,
          bagItemId: bagId,
          cardId: bagEffect.sourceId,
          cardName: sourceCardName,
          message: "Bag effect skipped because its condition was not met",
        });
        logResolveBagMessage(ctx, bagEffect, resolutionInput, "cancelled", "condition-not-met");
        flushTriggeredEventsToBag(ctx);
      } else {
        traceLorcanaRuntimeStep({
          kind: "bag.effect.resolution.started",
          moveId: "resolveBag",
          playerId: bagEffect.controllerId,
          bagItemId: bagId,
          cardId: bagEffect.sourceId,
          cardName: sourceCardName,
          message: "Effect goes to resolution",
        });
        const preResolutionTargetAnalysis = analyzeEffectTargets(
          bagEffect.effect,
          bagEffect.controllerId,
          ctx,
          bagEffect.sourceId as CardInstanceId,
          { eventSnapshot: resolutionInput.eventSnapshot },
        );
        // Triggered-ability effects anchor to the ABILITY SOURCE, not the
        // event's played card: `selector: "self"` (and other source-anchored
        // lookups) must resolve to the character/item that owns the trigger
        // even when the trigger subject is a different card (e.g.
        // "whenever you play a song, deal 1 damage to this character").
        // Event-identity needs read `eventCardPlayed` / trigger-subject refs.
        const effectAnchorCardPlayed: CardPlayedPayload = {
          ...bagEffect.cardPlayed,
          playerId:
            bagEffect.cardPlayed?.playerId ??
            (bagEffect.controllerId as CardPlayedPayload["playerId"]),
          cardId: bagEffect.sourceId as CardInstanceId,
        };
        const result = resolveActionEffect(
          ctx,
          effectAnchorCardPlayed,
          bagEffect.effect,
          resolutionInput,
          {
            allowPromptForExistingChosenTargets: true,
            sourceAbilityIndex: bagEffect.abilityIndex,
          },
        );
        if (result.status === "suspended") {
          traceLorcanaRuntimeStep({
            kind: "bag.effect.resolution.suspended",
            moveId: "resolveBag",
            playerId: bagEffect.controllerId,
            bagItemId: bagId,
            cardId: bagEffect.sourceId,
            cardName: sourceCardName,
            message: "Bag effect resolution is waiting for further input",
          });
          logResolveBagMessage(ctx, bagEffect, resolutionInput, "pending");
          // When auto-drain partially resolved a sequence (e.g. the leading
          // mandatory `draw` of "draw a card. Then, you may play a character...")
          // and the next step needs a player decision (a nested optional), keep
          // the bag entry with its effect rewritten to the pending sub-effect.
          // This preserves the player's bag-resolution affordance instead of
          // forcing them to discover a separately-tracked pendingEffect.
          // Triggered when: caller supplied no `params` (auto-drain calls resolveBag
          // with bagId only); top-level effect was a sequence; the pending effect
          // is an optional-selection.
          const pendingEffect = result.pendingEffect;
          pendingEffect.bagUsage = {
            id: bagEffect.id,
            abilityKey: bagEffect.abilityKey,
            trigger: bagEffect.trigger,
          };
          const callerParams = ctx.args.params;
          const isAutoDrain = !callerParams || Object.keys(callerParams).length === 0;
          const wasSequence =
            (bagEffect.effect as unknown as Record<string, unknown> | null)?.type === "sequence";
          const firstSequenceStepType =
            wasSequence && Array.isArray((bagEffect.effect as { steps?: unknown }).steps)
              ? ((
                  (bagEffect.effect as { steps: unknown[] }).steps[0] as
                    | { type?: unknown }
                    | undefined
                )?.type ?? null)
              : null;
          if (
            isAutoDrain &&
            wasSequence &&
            firstSequenceStepType === "draw" &&
            pendingEffect.kind === "optional-selection" &&
            pendingEffect.effect
          ) {
            const bagItems = ctx.G.triggeredAbilities.bag.items ?? [];
            const entry = bagItems.find((item) => item.id === bagId);
            if (entry) {
              entry.effect = pendingEffect.effect as typeof entry.effect;
              entry.resolutionInput = pendingEffect.resolutionInput as typeof entry.resolutionInput;
              ctx.G.pendingEffects = (ctx.G.pendingEffects ?? []).filter(
                (effect) => effect.id !== pendingEffect.id,
              );
              clearPendingActionChoice(ctx);
              flushTriggeredEventsToBag(ctx);
              return;
            }
          }
          // Work continues via pendingEffects — do not keep a duplicate bag row.
          removeBagEffect(ctx, bagId);
          return;
        }
        removeBagEffect(ctx, bagId);
        traceLorcanaRuntimeStep({
          kind: "bag.effect.resolution.completed",
          moveId: "resolveBag",
          playerId: bagEffect.controllerId,
          bagItemId: bagId,
          cardId: bagEffect.sourceId,
          cardName: sourceCardName,
          message: "Effect resolution completes",
        });
        const wasAutoRejectedForNoTargets = (() => {
          if (submittedTargets.length > 0 || resolutionInput.eventSnapshot?.anyEffectPerformed)
            return false;
          // For control-flow effects like "or" and "choice", skip the post-resolution auto-rejection check.
          // These effects have already validated their branches/options during resolution and should not be
          // marked as "no-valid-targets" after successful resolution of one branch.
          const effectRecord = unwrapTwoSeatChosenOpponent(
            bagEffect.effect,
            ctx.framework.state.playerIds,
          ) as Record<string, unknown> | null;
          if (
            effectRecord?.type === "or" ||
            effectRecord?.type === "choice" ||
            // Each opponent's nested effect resolves independently. A missing
            // discard target can still resolve a later reward branch.
            effectRecord?.type === "for-each-opponent"
          )
            return false;
          const targetAnalysis = analyzeEffectTargets(
            bagEffect.effect,
            bagEffect.controllerId,
            ctx,
            bagEffect.sourceId as CardInstanceId,
          );
          const availability = analyzeTargetSelectionAvailabilityFromAnalysis(
            bagEffect.effect,
            targetAnalysis,
          );
          if (availability.shouldAutoRejectForNoValidTargets) return true;
          if (
            preResolutionTargetAnalysis.requiresExplicitSelection &&
            preResolutionTargetAnalysis.minSelections > 0 &&
            preResolutionTargetAnalysis.cardCandidates.length +
              preResolutionTargetAnalysis.playerCandidates.length ===
              0
          ) {
            return true;
          }
          const firstStepEffect =
            effectRecord?.type === "sequence"
              ? ((effectRecord.steps as unknown[] | undefined)?.[0] ?? null)
              : null;
          if (firstStepEffect != null) {
            const stepAnalysis = analyzeEffectTargets(
              firstStepEffect,
              bagEffect.controllerId,
              ctx,
              bagEffect.sourceId as CardInstanceId,
            );
            if (
              analyzeTargetSelectionAvailabilityFromAnalysis(firstStepEffect, stepAnalysis)
                .shouldAutoRejectForNoValidTargets
            ) {
              return true;
            }
            return (
              preResolutionTargetAnalysis.requiresExplicitSelection &&
              preResolutionTargetAnalysis.minSelections > 0 &&
              preResolutionTargetAnalysis.cardCandidates.length +
                preResolutionTargetAnalysis.playerCandidates.length ===
                0
            );
          }
          return false;
        })();
        if (
          !wasAutoRejectedForNoTargets &&
          resolutionInput.eventSnapshot?.abilityFullyResolved !== false
        ) {
          recordBagEffectResolution(ctx, bagEffect);
        }
        logResolveBagMessage(
          ctx,
          bagEffect,
          resolutionInput,
          wasAutoRejectedForNoTargets ? "cancelled" : "completed",
          wasAutoRejectedForNoTargets ? "no-valid-targets" : undefined,
        );
      }
    } else {
      removeBagEffect(ctx, bagId);
      logResolveBagMessage(ctx, bagEffect, resolutionInput, "cancelled", "restriction");
    }

    settlePostBagResolution(ctx);
  },

  available: (ctx) => {
    // Block bag resolution while a pending effect (e.g., target selection from a played action card)
    // is awaiting resolution. CR 6.7.8.1: effects of a card played during resolution must fully
    // resolve before other bag triggers can be resolved.
    if (ctx.framework.state.priority.pendingChoice || (ctx.G.pendingEffects?.length ?? 0) > 0) {
      return false;
    }

    if (ctx.playerId !== getNextBagResolver(ctx)) {
      const bagItems = ctx.G.triggeredAbilities?.bag.items ?? [];
      return bagItems.some((bagEffect) => {
        const effectForAvailability = resolveConditionalEffectBranch(
          bagEffect.effect,
          ctx as unknown as Parameters<typeof evaluateActionCondition>[1],
          {
            ...bagEffect.cardPlayed,
            singerIds: bagEffect.cardPlayed.singerIds
              ? [...bagEffect.cardPlayed.singerIds]
              : undefined,
          },
          cloneActionResolutionInput(bagEffect.resolutionInput as ActionResolutionInput),
        );

        return (
          getDirectBagChooserId(ctx, bagEffect, effectForAvailability) === ctx.playerId &&
          isOnlyItemOfResolver(ctx, bagEffect)
        );
      });
    }

    return getBagItemsForCurrentResolver(ctx).length > 0;
  },
};

function assertNever(value: never): never {
  throw new Error(`Unhandled resolve bag status: ${String(value)}`);
}
