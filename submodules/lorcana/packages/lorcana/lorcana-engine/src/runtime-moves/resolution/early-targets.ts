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
import { buildResolutionSelectionContext } from "./action-effects/selection-context";
import type { ActionResolutionInput } from "./action-effects/types";

type PromptArgs = Parameters<typeof buildResolutionSelectionContext>[0];

/** Refuses targets with an answer that asks for none. */
export const NO_TARGETS = {
  valid: false,
  error: "This answer accepts no targets",
  errorCode: "INVALID_ACTION_TARGET",
} as const;

/**
 * Checks the cards or players sent along with the choice of a mode. Only what the mode would ask
 * this player for by itself may come early. Anything else would count as chosen, which also tells
 * whether an id the player can't know is a card. An effect without modes passes.
 */
export function validateModeTargets(
  ctx: PromptArgs["ctx"],
  choice: {
    effect: unknown;
    chooserId: PlayerId;
    controllerId: PlayerId;
    sourceCardId: CardInstanceId;
    cardPlayed: CardPlayedPayload;
    resolutionInput?: ActionResolutionInput;
  },
  answer: { choiceIndex?: number; targets?: unknown },
): RuntimeValidationResult {
  const { chooserId, controllerId, sourceCardId, cardPlayed, resolutionInput = {} } = choice;
  const effect = choice.effect as { type?: string; effect?: unknown } | undefined;
  const modal = (effect?.type === "optional" ? effect.effect : effect) as
    | { type?: string; options?: unknown[]; choices?: unknown[]; chooser?: unknown }
    | undefined;
  if (modal?.type !== "choice" && modal?.type !== "or") {
    return { valid: true };
  }
  if (answer.choiceIndex === undefined) {
    // The targets may be the player who will choose the mode.
    return isChosenPlayerTarget(modal.chooser) ? { valid: true } : NO_TARGETS;
  }
  // What a mode asks this player for first, which may come after a step without a choice.
  const findPrompt = (step: unknown): TargetResolutionSelectionContext | undefined => {
    const prompt = buildResolutionSelectionContext({
      origin: "pending-effect",
      requestId: "mode-targets",
      sourceCardId,
      chooserId,
      cardPlayed,
      effect: step,
      resolutionInput,
      ctx,
    });
    if (
      (prompt?.kind === "target-selection" || prompt?.kind === "discard-choice") &&
      prompt.chooserId === chooserId
    ) {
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
