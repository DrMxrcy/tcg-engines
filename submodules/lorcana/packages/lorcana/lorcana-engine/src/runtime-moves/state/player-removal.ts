// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3: a player who loses a multiplayer game leaves it immediately. All of
// their cards and effects are removed from the game, including triggered
// abilities they added to the bag that haven't resolved; generated static
// effects with a stated duration continue until that duration is finished.
// CR 1.8.1.3: the last player remaining in a multiplayer game wins.
// CR 2.3.3.4: a player who concedes loses the game.

import type { MoveExecutionContext, PlayerId } from "#core";
import { cleanupDanglingTargetEffects } from "../effects/continuous-effects";
import { invalidateStaticEffects } from "../rules/static-effects-invalidation";
import { getSeatOrder } from "../../types/runtime-state";
import { getPlayerCoconutIds, getPlayerCollectionIds } from "./coconut-source";

type PlayerRemovalContext = Pick<
  MoveExecutionContext,
  "G" | "playerId" | "query" | "framework" | "cards"
>;

type PlayersInGameState = {
  readonly lore: Readonly<Record<PlayerId, number>>;
  readonly seatOrder?: readonly PlayerId[];
  readonly removedPlayers?: readonly PlayerId[];
};

/** Zones whose cards leave the game with their owner (CR 9.2.3). */
const REMOVED_PLAYER_ZONES = ["play", "inkwell", "hand", "discard", "deck"] as const;

/** Of those, the zones whose cards the other players could not see. */
const HIDDEN_ZONES: readonly string[] = ["inkwell", "hand", "deck"];

/** True when the player has left the game (CR 9.2.3). */
export function isPlayerRemovedFromGame(
  G: { readonly removedPlayers?: readonly PlayerId[] },
  playerId: PlayerId,
): boolean {
  return G.removedPlayers?.includes(playerId) ?? false;
}

/** `playerIds` without the players who left the game (CR 9.2.3), order kept. */
export function filterPlayersInGame<T extends string>(
  G: { readonly removedPlayers?: readonly string[] } | undefined,
  playerIds: readonly T[],
): T[] {
  const removed = G?.removedPlayers;
  return removed?.length
    ? playerIds.filter((playerId) => !removed.includes(playerId))
    : [...playerIds];
}

/** Players still in the game, in seat order. */
export function getPlayersInGame(G: PlayersInGameState): PlayerId[] {
  const players = getSeatOrder(G);
  const removed = G.removedPlayers;
  return removed?.length ? players.filter((playerId) => !removed.includes(playerId)) : players;
}

/** Players who would remain in the game if `playerId` left it, in seat order. */
export function getPlayersRemainingAfter(G: PlayersInGameState, playerId: PlayerId): PlayerId[] {
  return getPlayersInGame(G).filter((candidate) => candidate !== playerId);
}

/**
 * Remove a player who lost from a game that goes on (CR 9.2.3). Callers end the
 * game instead when this would leave a single player (CR 1.8.1.3), so a
 * two-player game never reaches here.
 *
 * Their cards go to their limbo zone (out of the game, hidden from projections),
 * their unresolved bag entries, delayed triggers and the pending effects they
 * control are dropped, and modifiers placed on their cards end. Choices they
 * were making for another player's effect stay pending: the caller answers
 * them with no selection or skips them, then calls {@link dropPendingChoicesOf}. Effects they generated on
 * other players' cards or on players keep their stated duration. Passing the
 * turn when the removed player was the active player is up to the caller.
 */
export function removePlayerFromGame(ctx: PlayerRemovalContext, playerId: PlayerId): void {
  const G = ctx.G;
  G.removedPlayers = [...(G.removedPlayers ?? []), playerId];
  ctx.framework.undo.markBarrier("player-left");

  for (const zone of REMOVED_PLAYER_ZONES) {
    const cards = [...ctx.framework.zones.getCards({ zone, playerId })];
    if (cards.length > 0) {
      // Limbo is public: leaving the game must not show cards nobody had seen.
      const faceDown = HIDDEN_ZONES.includes(zone);
      for (const cardId of cards) {
        ctx.framework.zones.moveCard(cardId, { zone: "limbo", playerId }, { faceDown });
        if (faceDown) {
          ctx.cards.patchMeta(cardId, { publicFaceState: "faceDown" });
        }
      }
    }
  }
  // The player's Coconut leaves with them, which ends its abilities (Coconut ruling Q2).
  const coconuts = [
    ...getPlayerCoconutIds(ctx.framework.state, playerId),
    ...getPlayerCollectionIds(ctx.framework.state, playerId),
  ];
  if (coconuts.length > 0) {
    ctx.framework.zones.moveCards(coconuts, { zone: "limbo", playerId });
  }

  const triggered = G.triggeredAbilities;
  triggered.bag.items = triggered.bag.items.filter((entry) => entry.controllerId !== playerId);
  if (triggered.bag.lastResolvedPlayerId === playerId) {
    triggered.bag.lastResolvedPlayerId = undefined;
  }
  triggered.registrations = triggered.registrations.filter(
    (registration) => registration.controllerId !== playerId,
  );

  G.pendingEffects = G.pendingEffects.filter((effect) => effect.controllerId !== playerId);
  syncPendingChoice(ctx, playerId);

  cleanupDanglingTargetEffects(ctx);
  invalidateStaticEffects(ctx);
}

/**
 * Last resort for choices a removed player was making that could not be
 * resolved with no selection: drop them so the game does not wait on a player
 * who left.
 */
export function dropPendingChoicesOf(ctx: PlayerRemovalContext, playerId: PlayerId): void {
  ctx.G.pendingEffects = ctx.G.pendingEffects.filter((effect) => effect.chooserId !== playerId);
  syncPendingChoice(ctx, playerId);
}

/** Point the pending choice at a pending effect that still exists, if any. */
function syncPendingChoice(ctx: PlayerRemovalContext, removedPlayerId: PlayerId): void {
  const priority = ctx.framework.state.priority as {
    pendingChoice?: { type: string; playerID: string; requestID: string };
  };
  const pendingChoice = priority.pendingChoice;
  if (!pendingChoice) {
    return;
  }
  if (pendingChoice.type !== "action-effect") {
    if (pendingChoice.playerID === removedPlayerId) {
      priority.pendingChoice = undefined;
    }
    return;
  }
  if (ctx.G.pendingEffects.some((effect) => effect.id === pendingChoice.requestID)) {
    return;
  }
  const next = ctx.G.pendingEffects[0];
  priority.pendingChoice = next
    ? { type: "action-effect", playerID: next.chooserId, requestID: next.id }
    : undefined;
}
