import type { CardInstanceId, PlayerId } from "#core";
import type { ModifyStatEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import { createLorcanaLogProjection } from "../../../types";
import {
  addStatModifierEffect,
  cleanupDanglingTargetEffects,
  cleanupExpiredEffects,
} from "../../effects/continuous-effects";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import { sweepLethalDamageInPlay } from "../../state/lethal-damage-sweep";
import type { PlayCardExecutionContext } from "./types";

type ResolvedModifyStatEffectInput = {
  targets: CardInstanceId[];
  modifierByTarget?: Record<CardInstanceId, number>;
  /** Real seats for turn windows (inside for-each-opponent the context is narrowed). */
  seatPlayerIds?: readonly PlayerId[];
};

function isSupportedStat(
  value: unknown,
): value is "strength" | "willpower" | "lore" | "singer-threshold" {
  return (
    value === "strength" ||
    value === "willpower" ||
    value === "lore" ||
    value === "singer-threshold"
  );
}

export function isModifyStatEffect(effect: unknown): effect is ModifyStatEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "modify-stat"
  );
}

export function resolveModifyStatEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: ModifyStatEffect,
  resolvedInput: ResolvedModifyStatEffectInput,
): void {
  const stat = effect.stat;
  if (!isSupportedStat(stat)) {
    return;
  }

  const duration = effect.duration ?? "this-turn";
  if (duration !== "this-turn" && duration !== "until-start-of-next-turn") {
    return;
  }

  const targets = resolvedInput.targets;
  if (targets.length === 0) {
    return;
  }

  const currentTurn = ctx.framework.state.status.turn ?? 1;
  const turnPlayerId = resolveTurnOwnerId(ctx.framework.state, ctx.G);
  cleanupExpiredEffects(ctx, currentTurn);
  cleanupDanglingTargetEffects(ctx);
  let reducedWillpower = false;

  for (const targetId of targets) {
    const resolvedModifier = resolvedInput.modifierByTarget?.[targetId];
    const modifier =
      typeof resolvedModifier === "number" && Number.isFinite(resolvedModifier)
        ? resolvedModifier
        : undefined;
    if (modifier === undefined) {
      continue;
    }

    addStatModifierEffect(ctx, {
      sourceId: cardPlayed.cardId,
      targetId,
      controllerId: cardPlayed.playerId,
      stat,
      modifier,
      condition: effect.condition,
      duration,
      currentTurn,
      nonStacking: effect.nonStacking === true,
      turnPlayerId,
      playerIds: resolvedInput.seatPlayerIds ?? ctx.framework.state.playerIds,
    });
    if (stat === "willpower" && modifier < 0) {
      reducedWillpower = true;
    }
    if (stat === "lore" && duration === "this-turn" && !effect.condition && !effect.nonStacking) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.loreModifiedThisTurn",
          { sourceId: cardPlayed.cardId, targetId, modifier },
          { mode: "PUBLIC" },
          "action",
        ),
      );
    }
    if (stat === "strength" && !effect.condition && !effect.nonStacking) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.outcome.strengthModified",
          { sourceId: cardPlayed.cardId, targetId, modifier },
          { mode: "PUBLIC" },
          "action",
        ),
      );
    }
  }

  // §1.8.1.4: lowering Willpower can make damage >= Willpower (0 >= 0 with no damage),
  // so the game state check must banish those characters once the reduction applies.
  if (reducedWillpower) {
    sweepLethalDamageInPlay(ctx, { reasonCardId: cardPlayed.cardId });
  }
}
