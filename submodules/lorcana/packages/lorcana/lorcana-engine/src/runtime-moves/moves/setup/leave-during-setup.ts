// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3 (a player who loses leaves the game), 2.1.3 (turn order begins with
// the starting player and moves to the left), 2.2.2 (players alter their hands
// from the starting player, in turn order), 9.2.1 (play proceeds to the left).

import type { MoveExecutionContext, PlayerId } from "#core";
import { createLorcanaLogProjection } from "../../../types";
import { getSeatOrder } from "../../../types/runtime-state";
import { getPlayersInGame, removePlayerFromGame } from "../../state/player-removal";

type LeaveDuringSetupContext = Pick<
  MoveExecutionContext,
  "G" | "playerId" | "query" | "framework" | "cards"
>;

/**
 * A player leaves during the Setup stage of a game that goes on (the caller
 * ends the game when one player would remain). Their cards leave with them and
 * setup continues with the others: a starting-player choice they were making
 * passes to the next player on their left; they are skipped for the hand
 * alteration; if they were the starting player, the next player in turn order
 * becomes the starting player. No turn exists yet, so nothing passes a turn.
 */
export function leaveDuringSetup(ctx: LeaveDuringSetupContext, playerId: PlayerId): void {
  const { framework } = ctx;
  const status = framework.state.status;
  removePlayerFromGame(ctx, playerId);
  const nextPlayer = nextPlayerInGameAfter(ctx, playerId);

  if (status.otp == null) {
    if (status.choosingFirstPlayer === playerId || framework.state.priority.holder === playerId) {
      framework.status.patch({ choosingFirstPlayer: nextPlayer });
      if (nextPlayer) {
        framework.priority.openWindow(nextPlayer);
      }
    }
    return;
  }

  const pendingMulligan = ((status.pendingMulligan ?? []) as PlayerId[]).filter(
    (id) => id !== playerId,
  );
  framework.status.patch(
    status.otp === playerId
      ? { pendingMulligan, otp: nextPlayer, turnOwnerId: nextPlayer }
      : { pendingMulligan },
  );

  const nextToAlter = pendingMulligan[0];
  if (nextToAlter) {
    if (framework.state.priority.holder !== nextToAlter) {
      framework.priority.openWindow(nextToAlter);
    }
  } else {
    framework.log(
      createLorcanaLogProjection("lorcana.setup.done", {}, { mode: "PUBLIC" }, "action"),
    );
  }
}

/** The next player still in the game to the left of `playerId`, in seat order. */
function nextPlayerInGameAfter(
  ctx: LeaveDuringSetupContext,
  playerId: PlayerId,
): PlayerId | undefined {
  const seats = getSeatOrder(ctx.G);
  const inGame = getPlayersInGame(ctx.G);
  const start = seats.indexOf(playerId);
  for (let offset = 1; offset <= seats.length; offset += 1) {
    const candidate = seats[(start + offset) % seats.length]!;
    if (inGame.includes(candidate)) {
      return candidate;
    }
  }
  return undefined;
}
