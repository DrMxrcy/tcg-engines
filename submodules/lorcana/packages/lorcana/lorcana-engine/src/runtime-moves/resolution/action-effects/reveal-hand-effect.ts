import type { CardInstanceId } from "#core";
import type { RevealHandEffect } from "@tcg/lorcana-types";
import type { CardPlayedPayload } from "../../../types";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";
import { resolveTargetPlayerIds } from "./player-target-resolver";
import { getEffectTargetSelectionInput } from "./selection-state";
import { markLastEffectPerformed } from "./event-snapshot-utils";
import { revealWindowExpiry } from "./reveal-window-expiry";

export function isRevealHandEffect(effect: unknown): effect is RevealHandEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "reveal-hand"
  );
}

export function resolveRevealHandEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: RevealHandEffect,
  resolutionInput: ActionResolutionInput,
): void {
  const targetPlayers = resolveTargetPlayerIds(
    ctx,
    cardPlayed,
    effect.target,
    getEffectTargetSelectionInput(effect.target, resolutionInput),
  );
  resolutionInput.eventSnapshot ??= {};
  let revealedAnyCards = false;

  for (const playerId of targetPlayers) {
    const handCards = ctx.framework.zones.getCards({
      zone: "hand",
      playerId,
    }) as CardInstanceId[];

    if (handCards.length === 0) {
      continue;
    }

    const isPrivateLook = effect.visibility === "controller";
    // The reveal (or private look) lasts while the effect resolves and in the
    // state right after it. Without an expiry the window outlived the effect:
    // pass-turn only clears the passing player's own hand, so an opponent's
    // revealed hand stayed visible through later turns, and a revealed card
    // later put into a deck stayed visible at deck top or bottom.
    ctx.framework.zones.reveal(
      handCards,
      isPrivateLook ? [cardPlayed.playerId] : "all",
      revealWindowExpiry(ctx),
    );
    revealedAnyCards = true;
    if (!isPrivateLook) {
      for (const cardId of handCards) {
        ctx.cards.patchMeta(cardId, { revealed: true });
      }
    }
  }
  // A later sequence step may have no targets even though this reveal happened.
  markLastEffectPerformed(resolutionInput.eventSnapshot, revealedAnyCards);
}
