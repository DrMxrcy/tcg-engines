import type { CardInstanceId } from "#core";
import type { ExertInkwellEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { resolveTargetPlayerIds } from "./player-target-resolver";
import { getEffectTargetSelectionInput } from "./selection-state";
import { markLastEffectPerformed } from "./event-snapshot-utils";

export function isExertInkwellEffect(effect: unknown): effect is ExertInkwellEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "exert-inkwell"
  );
}

/**
 * Exerts every ready card in the target players' inkwells, the same state
 * change paying ink makes. Ink cards are not characters or items, so no
 * exert triggers fire.
 */
export function resolveExertInkwellEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: ExertInkwellEffect,
  resolutionInput: ActionResolutionInput,
): void {
  resolutionInput.eventSnapshot ??= {};
  const targetPlayers = resolveTargetPlayerIds(
    ctx,
    cardPlayed,
    effect.target,
    getEffectTargetSelectionInput(effect.target, resolutionInput),
  );

  let exertedAny = false;
  for (const playerId of targetPlayers) {
    const inkwellCards = ctx.framework.zones.getCards({
      zone: "inkwell",
      playerId,
    }) as CardInstanceId[];

    for (const cardId of inkwellCards) {
      if (ctx.cards.get(cardId)?.meta?.state === "exerted") {
        continue;
      }
      ctx.cards.patchMeta(cardId, { state: "exerted" });
      exertedAny = true;
    }
  }

  markLastEffectPerformed(resolutionInput.eventSnapshot, exertedAny);
}
