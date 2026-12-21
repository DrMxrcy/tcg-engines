/**
 * Shift granted to cards outside play by a static `gain-shift` effect
 * ("Mickey Mouse character cards in your hand, deck, and discard gain Shift 2 {I}.").
 *
 * The grant is an extra option: a card with printed Shift keeps it and also
 * gets the granted Shift (staff ruling, Rav_Kyle 2026-08-12). The granted
 * Shift goes onto one of your characters with the same name (CR 8.10.1).
 *
 * A shift play reads its rules from a "shift definition": the card definition
 * with its printed Shift keywords replaced by the granted one, so the existing
 * Shift rules, cost and target code run unchanged on it.
 */

import type { PlayerId } from "#core";
import type { KeywordAbilityDefinition, LorcanaCardDefinition } from "@tcg/lorcana-types";
import { cardHasName } from "../../card-utils";
import { getEffectsForPlayer, type StaticEffectRegistry } from "../../rules/static-effect-registry";
import { getShiftRules } from "./play-card-rules";

type GrantedShiftZone = "hand" | "deck" | "discard";

function readGrantedShiftInkCost(
  payload: Record<string, unknown>,
  cardDef: LorcanaCardDefinition,
  zone: string | undefined,
): number | undefined {
  const zones = Array.isArray(payload.zones) ? (payload.zones as GrantedShiftZone[]) : [];
  if (!zone || !zones.includes(zone as GrantedShiftZone)) {
    return undefined;
  }
  if (typeof payload.cardType === "string" && payload.cardType !== cardDef.cardType) {
    return undefined;
  }
  if (typeof payload.name === "string" && !cardHasName(cardDef, payload.name)) {
    return undefined;
  }
  const ink = (payload.cost as { ink?: unknown } | undefined)?.ink;
  return typeof ink === "number" && Number.isFinite(ink) && ink >= 0 ? ink : undefined;
}

/** True when some gain-shift effect gives `playerId`'s cards Shift (cheap pre-check). */
export function hasGrantedShiftEffects(
  registry: StaticEffectRegistry | undefined,
  playerId: PlayerId,
): boolean {
  return registry ? getEffectsForPlayer(registry, playerId, "gain-shift").length > 0 : false;
}

/**
 * The cheapest Shift cost granted to `cardDef` while it is in `zone` and
 * owned by `playerId`, or undefined when nothing grants Shift to it.
 */
export function getGrantedShiftInkCost(args: {
  registry: StaticEffectRegistry | undefined;
  playerId: PlayerId;
  cardDef: LorcanaCardDefinition | undefined;
  zone: string | undefined;
}): number | undefined {
  const { registry, playerId, cardDef, zone } = args;
  if (!(registry && cardDef && hasGrantedShiftEffects(registry, playerId))) {
    return undefined;
  }
  let cheapest: number | undefined;
  for (const effect of getEffectsForPlayer(registry, playerId, "gain-shift")) {
    const ink = readGrantedShiftInkCost(effect.payload, cardDef, zone);
    if (ink !== undefined && (cheapest === undefined || ink < cheapest)) {
      cheapest = ink;
    }
  }
  return cheapest;
}

/** `cardDef` with its printed Shift keywords replaced by "Shift <ink> {I}" onto its own name. */
export function withGrantedShift(
  cardDef: LorcanaCardDefinition,
  inkCost: number,
): LorcanaCardDefinition {
  const grantedShift = {
    type: "keyword",
    keyword: "Shift",
    cost: { ink: inkCost },
    shiftTarget: cardDef.name,
    text: `Shift ${inkCost} {I}`,
  } as KeywordAbilityDefinition;
  const otherAbilities = (cardDef.abilities ?? []).filter(
    (ability) => !(ability.type === "keyword" && ability.keyword === "Shift"),
  );
  return {
    ...cardDef,
    abilities: [...otherAbilities, grantedShift],
  } as LorcanaCardDefinition;
}

/**
 * The definition a shift play uses. `grantedShift: true` picks the granted
 * Shift (undefined when there is none); otherwise the printed Shift, falling
 * back to the granted one only for a card without printed Shift. Without a
 * grant this returns `cardDef` unchanged, so normal Shift is untouched.
 */
export function resolveShiftPlayDefinition(args: {
  registry: StaticEffectRegistry | undefined;
  playerId: PlayerId;
  cardDef: LorcanaCardDefinition;
  zone: string | undefined;
  grantedShift?: boolean;
}): LorcanaCardDefinition | undefined {
  const { cardDef, grantedShift } = args;
  if (grantedShift !== true && getShiftRules(cardDef)) {
    return cardDef;
  }
  const grantedInk = getGrantedShiftInkCost(args);
  if (grantedInk === undefined) {
    return grantedShift === true ? undefined : cardDef;
  }
  return withGrantedShift(cardDef, grantedInk);
}
