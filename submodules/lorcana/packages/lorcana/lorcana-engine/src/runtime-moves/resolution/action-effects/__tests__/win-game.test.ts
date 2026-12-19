import { describe, expect, it } from "bun:test";
import type { WinGameEffect } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../types";
import {
  createCardPlayed,
  createTestContext,
  PLAYER_ONE,
  PLAYER_TWO,
} from "../../../../testing/unit-harness";
import { resolveWinGameEffect } from "../win-game-effect";

type EndGameCall = { winner?: string; reason?: string };

function withEndGameRecorder(ctx: PlayCardExecutionContext): EndGameCall[] {
  const calls: EndGameCall[] = [];
  (ctx.framework as unknown as { events: Record<string, unknown> }).events.endGame = (
    result: EndGameCall,
  ) => {
    calls.push(result);
  };
  return calls;
}

const effect: WinGameEffect = { type: "win-game" };

describe("win-game", () => {
  it("ends the game with the effect's controller as the winner", () => {
    const ctx = createTestContext({
      definitions: { src: { id: "src", cardType: "character", name: "Usurper" } },
    });
    const calls = withEndGameRecorder(ctx);
    const resolutionInput = {};

    resolveWinGameEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      resolutionInput,
    );

    expect(calls).toEqual([{ winner: PLAYER_ONE, reason: "Won by card effect (Usurper)" }]);
  });

  it("makes the controller win even when it is not the active player", () => {
    const ctx = createTestContext({ currentPlayer: PLAYER_ONE });
    const calls = withEndGameRecorder(ctx);

    resolveWinGameEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_TWO }),
      effect,
      {},
    );

    expect(calls).toEqual([{ winner: PLAYER_TWO, reason: "Won by card effect" }]);
  });

  it("keeps the first result when two wins resolve in the same move", () => {
    const ctx = createTestContext();
    const status = ctx.framework.state.status as unknown as { gameEnded?: boolean };
    const calls: EndGameCall[] = [];
    // Like the runtime: endGame writes the live status while the snapshot flag stays false.
    (ctx.framework as unknown as { events: Record<string, unknown> }).events.endGame = (
      result: EndGameCall,
    ) => {
      calls.push(result);
      status.gameEnded = true;
    };

    resolveWinGameEffect(ctx, createCardPlayed({ cardId: "a", playerId: PLAYER_ONE }), effect, {});
    resolveWinGameEffect(ctx, createCardPlayed({ cardId: "b", playerId: PLAYER_TWO }), effect, {});

    expect(ctx.framework.state.gameEnded).toBe(false);
    expect(calls).toEqual([{ winner: PLAYER_ONE, reason: "Won by card effect" }]);
  });

  it("keeps the first result when the game has already ended", () => {
    const ctx = createTestContext();
    (ctx.framework.state as unknown as { gameEnded: boolean }).gameEnded = true;
    const calls = withEndGameRecorder(ctx);

    resolveWinGameEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      {},
    );

    expect(calls).toEqual([]);
  });
});
