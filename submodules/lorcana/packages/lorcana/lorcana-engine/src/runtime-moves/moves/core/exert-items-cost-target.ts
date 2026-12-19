import type { CardInstanceId, MoveInput, MoveValidationContext } from "#core";
import type { LorcanaCard } from "@tcg/lorcana-types";

type ExertItemsCostTargetContext = Pick<MoveValidationContext<MoveInput>, "framework" | "cards">;

export type ExertItemsCostTargetRejection = {
  error: string;
  errorCode: string;
};

function getZoneFromZoneKey(zoneKey: string | undefined): string | undefined {
  if (!zoneKey) {
    return undefined;
  }

  return zoneKey.includes(":") ? zoneKey.split(":", 1)[0] : zoneKey;
}

/**
 * Why one card cannot be exerted to pay the exert-items alternative cost
 * (e.g., Scrooge McDuck - Resourceful Miser), or undefined when it can: it must
 * exist, be an item, be in play under `currentPlayer`'s control, and be ready.
 * Each target is judged on its own. The playCard validator and the
 * available-moves search both use this check.
 */
export function getExertItemsCostTargetRejection(
  ctx: ExertItemsCostTargetContext,
  currentPlayer: string,
  exertTargetId: CardInstanceId,
): ExertItemsCostTargetRejection | undefined {
  const exertCard = ctx.cards.get(exertTargetId);
  if (!exertCard) {
    return { error: "Exert target card not found", errorCode: "EXERT_TARGET_NOT_FOUND" };
  }

  const exertCardDef = exertCard.definition as LorcanaCard | undefined;
  if (!exertCardDef || exertCardDef.cardType !== "item") {
    return { error: "Exert target must be an item", errorCode: "EXERT_TARGET_NOT_ITEM" };
  }

  const exertZoneKey = ctx.framework.zones.getCardZone(exertTargetId);
  const exertZone = getZoneFromZoneKey(exertZoneKey);
  const exertOwner = ctx.framework.zones.getCardOwner(exertTargetId);
  if (exertZone !== "play" || exertOwner !== currentPlayer) {
    return {
      error: "Exert target must be an item you control in play",
      errorCode: "EXERT_TARGET_NOT_IN_PLAY",
    };
  }

  if (exertCard.meta?.state === "exerted") {
    return { error: "Exert target must be a ready item", errorCode: "EXERT_TARGET_MUST_BE_READY" };
  }

  return undefined;
}
