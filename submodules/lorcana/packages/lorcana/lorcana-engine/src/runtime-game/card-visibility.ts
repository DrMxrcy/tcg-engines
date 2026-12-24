/**
 * Who can identify a card: the one rule the projected board, the filtered game
 * state and the public move logs share.
 */

import type { ViewRoleContext } from "#core";
import { revealWindowCoversCard } from "../core/runtime/reveal-window-coverage";
import { isCoconutZoneKey, isCollectionZoneKey } from "../runtime-moves/state/coconut-source";
import { isFacedownUnderCardMeta } from "../runtime-moves/state/facedown-under-meta";
import type { LorcanaMatchState } from "../types";

/** Whether an open reveal window shows this viewer the card. */
export function isCardVisibleViaReveal(
  state: LorcanaMatchState,
  cardId: string,
  roleCtx: ViewRoleContext,
): boolean {
  if (roleCtx.role === "judge") {
    return true;
  }

  return state.ctx.zones.reveals.active.some((reveal) => {
    // A card revealed in a hand or face-down inkwell stops being covered once it
    // leaves that zone (revealWindowCoversCard), so it is not identifiable in a
    // new hidden zone even while the window is open.
    if (!revealWindowCoversCard(reveal, cardId, state.ctx.zones.private.cardIndex)) {
      return false;
    }

    if (reveal.visibleTo === "all") {
      return true;
    }

    return (
      roleCtx.role === "player" && !!roleCtx.playerID && reveal.visibleTo.includes(roleCtx.playerID)
    );
  });
}

/** Zones whose cards every viewer can identify. */
export function isPublicProjectionZone(zoneKey: string | undefined): boolean {
  return (
    zoneKey === "play" ||
    zoneKey?.startsWith("play:") === true ||
    zoneKey === "discard" ||
    zoneKey?.startsWith("discard:") === true ||
    isCoconutZoneKey(zoneKey) ||
    isCollectionZoneKey(zoneKey)
  );
}

export function isDeckZoneKey(zoneKey: string | undefined): boolean {
  return zoneKey === "deck" || zoneKey?.startsWith("deck:") === true;
}

function isInkwellZoneKey(zoneKey: string | undefined): boolean {
  return zoneKey === "inkwell" || zoneKey?.startsWith("inkwell:") === true;
}

/** Where action cards being played, and cards under another card, are kept. */
export function isLimboZoneKey(zoneKey: string | undefined): boolean {
  return zoneKey === "limbo" || zoneKey?.startsWith("limbo:") === true;
}

/** Whether this viewer can identify the card in this state. */
export function isCardVisibleToRole(
  state: LorcanaMatchState,
  cardId: string,
  roleCtx: ViewRoleContext,
): boolean {
  if (roleCtx.role === "judge") {
    return true;
  }

  const indexEntry = state.ctx.zones.private.cardIndex[cardId];
  if (!indexEntry) {
    return false;
  }

  const meta = state.ctx.zones.private.cardMeta[cardId];
  if (meta?.publicFaceState === "faceUp") {
    return true;
  }

  // Not even its owner can look at a card facedown under another card (CR 8.4.2).
  if (isLimboZoneKey(indexEntry.zoneKey)) {
    return !isFacedownUnderCardMeta(meta) || isCardVisibleViaReveal(state, cardId, roleCtx);
  }

  if (isPublicProjectionZone(indexEntry.zoneKey)) {
    return true;
  }

  if (isInkwellZoneKey(indexEntry.zoneKey)) {
    return isCardVisibleViaReveal(state, cardId, roleCtx);
  }

  // Nobody can look at a deck, not even its owner (CR 7.2.2): only a reveal shows its cards.
  if (
    roleCtx.role === "player" &&
    roleCtx.playerID === indexEntry.ownerID &&
    !isDeckZoneKey(indexEntry.zoneKey)
  ) {
    return true;
  }

  return isCardVisibleViaReveal(state, cardId, roleCtx);
}
