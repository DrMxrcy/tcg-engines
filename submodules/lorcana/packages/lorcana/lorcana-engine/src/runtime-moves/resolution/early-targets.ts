import type { CardInstanceId, PlayerId, RuntimeValidationResult } from "#core";
import type { CardPlayedPayload, TargetResolutionSelectionContext } from "../../types";
import {
  analyzeEffectTargets,
  isChosenPlayerTarget,
  validateAndNormalizeTargetSelection,
} from "../../targeting/runtime";
import {
  getTargetedPlayCardEffect,
  validatePlayCardEffectSelection,
} from "./action-effects/play-card-effect";
import { evaluateActionCondition } from "./action-effects/action-condition-evaluator";
import {
  buildResolutionSelectionContext,
  resolveChoiceChooserId,
} from "./action-effects/selection-context";
import type { ActionResolutionInput } from "./action-effects/types";

type PromptArgs = Parameters<typeof buildResolutionSelectionContext>[0];

/** Refuses targets with an answer that asks for none. */
export const NO_TARGETS = {
  valid: false,
  error: "This answer accepts no targets",
  errorCode: "INVALID_ACTION_TARGET",
} as const;

type Modal = { type?: string; options?: unknown[]; choices?: unknown[]; chooser?: unknown };

/** The modes that the effect asks for first, and who chooses one; without modes, what it does. */
function findModal(
  ctx: PromptArgs["ctx"],
  effect: unknown,
  cardPlayed: CardPlayedPayload,
  resolutionInput: ActionResolutionInput,
): { modal?: Modal; plain?: unknown; chooser?: PlayerId | "chosen player" | "opponent" } {
  const node = effect as
    | (Modal &
        Record<"effect" | "then" | "else" | "ifTrue" | "ifFalse", unknown> & {
          cost?: object;
          condition?: unknown;
          chosen?: boolean;
        })
    | undefined;
  const find = (inner: unknown) => findModal(ctx, inner, cardPlayed, resolutionInput);
  switch (node?.type) {
    case "choice":
    case "or":
      return {
        modal: node,
        chooser: isChosenPlayerTarget(node.chooser)
          ? "chosen player"
          : resolveChoiceChooserId(ctx, cardPlayed, node as never, resolutionInput),
      };
    case "optional":
      return find(node.effect);
    case "pay-cost":
      // Another cost may ask for cards of its own.
      return Object.keys(node.cost ?? {}).every((key) => key === "ink") ? find(node.effect) : {};
    case "conditional":
      return find(
        evaluateActionCondition(
          node.condition as never,
          ctx as never,
          cardPlayed,
          resolutionInput as never,
        )
          ? (node.then ?? node.effect ?? node.ifTrue)
          : (node.else ?? node.ifFalse),
      );
    case "for-each-opponent":
      return { ...find(node.effect), chooser: node.chosen ? "chosen player" : "opponent" };
    default:
      return { plain: effect };
  }
}

/**
 * Checks the cards or players sent along with the choice of a mode. Only what the mode would ask
 * this player for by itself may come early. Anything else would count as chosen, which also tells
 * whether an id the player can't know is a card. Without modes only the choice of another player is
 * kept from them.
 */
export function validateEarlyTargets(
  ctx: PromptArgs["ctx"],
  choice: {
    effect: unknown;
    chooserId: PlayerId;
    controllerId: PlayerId;
    sourceCardId: CardInstanceId;
    cardPlayed: CardPlayedPayload;
    resolutionInput?: ActionResolutionInput;
    /** The modes are what this player is asked for now. */
    choosesMode?: boolean;
  },
  answer: { choiceIndex?: number; targets?: unknown },
): RuntimeValidationResult {
  const { chooserId, controllerId, sourceCardId, cardPlayed, resolutionInput = {} } = choice;
  const targets = Array.isArray(answer.targets) ? answer.targets : [answer.targets];
  const onlyPlayers =
    targets.length > 0 && targets.every((id) => ctx.framework.state.playerIds.includes(id));
  const buildPrompt = (step: unknown) => {
    const prompt = buildResolutionSelectionContext({
      origin: "pending-effect",
      requestId: "early-targets",
      sourceCardId,
      chooserId,
      cardPlayed,
      effect: step,
      resolutionInput,
      ctx,
    });
    return prompt?.kind === "target-selection" || prompt?.kind === "discard-choice"
      ? prompt
      : undefined;
  };
  const { modal, plain, chooser } = findModal(ctx, choice.effect, cardPlayed, resolutionInput);
  if (!modal) {
    const prompt = plain ? buildPrompt(plain) : undefined;
    return prompt && prompt.chooserId !== chooserId && !onlyPlayers ? NO_TARGETS : { valid: true };
  }
  if (!choice.choosesMode && chooser === "chosen player") {
    // The targets are the player who will choose the mode.
    return onlyPlayers ? { valid: true } : NO_TARGETS;
  }
  if (answer.choiceIndex === undefined || (!choice.choosesMode && chooser !== chooserId)) {
    return NO_TARGETS;
  }
  // What a mode asks this player for first, which may come after a step without a choice.
  const findPrompt = (step: unknown): TargetResolutionSelectionContext | undefined => {
    const prompt = buildPrompt(step);
    if (prompt?.chooserId === chooserId) {
      return prompt;
    }
    const { type, steps } = step as { type?: string; steps?: unknown[] };
    if (type !== "sequence") return undefined;
    for (const inner of steps ?? []) {
      const found = findPrompt(inner);
      if (found) return found;
    }
    return undefined;
  };
  const mode = (modal.options ?? modal.choices)?.[answer.choiceIndex];
  if (!mode) {
    return NO_TARGETS;
  }
  const prompt = findPrompt(mode);
  if (!prompt || prompt.maxSelections === 0) {
    return NO_TARGETS;
  }
  const analysis = {
    ...analyzeEffectTargets(mode, controllerId, ctx, sourceCardId, {
      includeDeferredChosenSelections: true,
      eventSnapshot: resolutionInput.eventSnapshot,
    }),
    cardCandidates: [...prompt.cardCandidateIds],
    playerCandidates: [...prompt.playerCandidateIds],
    minSelections: prompt.minSelections,
    maxSelections: prompt.maxSelections,
  };
  const validation = validateAndNormalizeTargetSelection(answer.targets, analysis, {
    currentPlayer: chooserId,
    ctx,
    sourceCardId,
  });
  if (!validation.valid) {
    return validation;
  }
  const playCardEffect = getTargetedPlayCardEffect(mode);
  return playCardEffect
    ? validatePlayCardEffectSelection(
        ctx as unknown as Parameters<typeof validatePlayCardEffectSelection>[0],
        cardPlayed,
        playCardEffect,
        { ...resolutionInput, chooserPlayerId: chooserId },
        validation.selection.cardIds as CardInstanceId[],
      )
    : { valid: true };
}
