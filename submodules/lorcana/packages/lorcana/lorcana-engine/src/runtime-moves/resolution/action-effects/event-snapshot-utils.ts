import type { CardInstanceId } from "#core";
import type { DynamicAmountEventSnapshot } from "../../../types/domain-events";
import type { PlayCardExecutionContext } from "./types";

export function didLastEffectPerform(
  eventSnapshot: DynamicAmountEventSnapshot | undefined,
): boolean {
  return eventSnapshot?.lastEffectPerformed === true;
}

export function markLastEffectPerformed(
  eventSnapshot: DynamicAmountEventSnapshot | undefined,
  performed: boolean,
): void {
  if (eventSnapshot) {
    eventSnapshot.lastEffectPerformed = performed;
    eventSnapshot.anyEffectPerformed = eventSnapshot.anyEffectPerformed === true || performed;
    eventSnapshot.effectOutcomeReported = true;
  }
}

/**
 * CR 7.1.6: false when a card the trigger refers to ("that card", "this card")
 * has changed zones since the trigger was added to the bag (it is a new card).
 * Known limit: zone keys only, so a same-zone round trip (discard -> hand -> discard)
 * before resolution is not detected.
 */
export function isStillTriggerCard(
  ctx: Pick<PlayCardExecutionContext, "framework">,
  eventSnapshot: DynamicAmountEventSnapshot | undefined,
  cardId: CardInstanceId,
  sourceCardId?: CardInstanceId,
): boolean {
  const zones = eventSnapshot?.zonesAtTrigger;
  if (!zones) {
    return true;
  }
  const currentZone = ctx.framework.zones.getCardZone(cardId);
  const roleZones = [
    cardId === sourceCardId ? zones.source : undefined,
    cardId === eventSnapshot.triggerSourceCardId ? zones.triggerSource : undefined,
    cardId === eventSnapshot.subjectCardId ? zones.subject : undefined,
  ];
  return roleZones.every((zone) => zone === undefined || zone === currentZone);
}

export function resetLastEffectPerformed(
  eventSnapshot: DynamicAmountEventSnapshot | undefined,
): void {
  // Reset the local if-you-do prerequisite, not the whole ability outcome.
  if (eventSnapshot) {
    eventSnapshot.lastEffectPerformed = false;
    eventSnapshot.effectOutcomeReported = false;
  }
}
