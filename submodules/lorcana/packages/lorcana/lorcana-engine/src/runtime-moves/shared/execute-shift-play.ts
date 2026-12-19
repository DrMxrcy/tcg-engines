import type { CardInstanceId, PlayerId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../resolution/action-effects/types";
import { attachAdditionalShiftTarget, attachShiftStack } from "../state/shift-stack";
import { retargetContinuousEffects } from "../effects/continuous-effects";
import {
  getEntersWithDamageAmount,
  getObservingEntersWithDamage,
} from "../resolution/action-effects/play-card-effect";

export interface ExecuteShiftPlayOptions {
  entersExerted?: boolean;
  temporaryShiftReturnTurn?: number;
  additionalShiftTargets?: CardInstanceId[];
}

/**
 * Executes the Shift stacking mechanic for a card that has just been moved to
 * the play zone. Handles damage inheritance and enters-play state.
 *
 * Lethal inherited or entry damage is not checked here: the card has been
 * played, so the caller records the play event first and the next game state
 * check banishes it (CR 1.8.1, 4.3.3, 4.3.4.2, 6.7.9), exactly as for a
 * character played without Shift.
 */
export function executeShiftPlay(
  ctx: PlayCardExecutionContext,
  cardId: CardInstanceId,
  shiftTarget: CardInstanceId,
  playerId: PlayerId,
  cardDef: LorcanaCardDefinition,
  options?: ExecuteShiftPlayOptions,
): void {
  const targetMeta = ctx.cards.require(shiftTarget).meta;
  attachShiftStack(ctx, cardId, shiftTarget, playerId, targetMeta);
  retargetContinuousEffects(ctx, shiftTarget, cardId);
  for (const additionalTarget of options?.additionalShiftTargets ?? []) {
    attachAdditionalShiftTarget(ctx, cardId, additionalTarget, playerId);
    retargetContinuousEffects(ctx, additionalTarget, cardId);
  }

  const shiftedMeta = ctx.cards.require(cardId).meta;
  const entersWithDamage = getEntersWithDamageAmount(
    cardDef as Parameters<typeof getEntersWithDamageAmount>[0],
  );
  const inheritedDamage =
    Number(shiftedMeta?.damage ?? 0) +
    entersWithDamage +
    getObservingEntersWithDamage(ctx, cardDef, playerId, cardId);
  ctx.cards.setMeta(cardId, {
    ...shiftedMeta,
    state: options?.entersExerted ? "exerted" : shiftedMeta?.state,
    damage: inheritedDamage,
    playedViaShift: true,
    playedCostType: "shift",
    temporaryShiftReturnTurn: options?.temporaryShiftReturnTurn,
  });
}
