import { describe, expect, it } from "bun:test";
import { createPlayerId } from "#core";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../../testing/lorcana-multiplayer-test-engine";

describe("forfeitGame", () => {
  it("records a judge-role move history entry so server drops can persist", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10 }, { deck: 10 });
    const server = testEngine.asServer();
    const before = server.getMoveHistory().length;
    const winnerId = createPlayerId(CANONICAL_PLAYER_ONE);

    const result = server.forfeitGame(winnerId, "disconnect");

    expect(result.success).toBe(true);
    const added = server.getMoveHistory().slice(before);
    expect(added).toEqual([
      expect.objectContaining({
        moveId: "forfeitGame",
        role: "judge",
        playerId: winnerId,
      }),
    ]);
    expect(server.hasGameEnded()).toBe(true);
    expect(server.getGameEndResult()).toBe(winnerId);
  });

  it("a clock loss from the server ends a two-player game for the other player", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10 }, { deck: 10 });
    const server = testEngine.asServer();
    const winnerId = createPlayerId(CANONICAL_PLAYER_TWO);
    const loserId = createPlayerId(CANONICAL_PLAYER_ONE);

    expect(server.forfeitGame(winnerId, "loss-on-time", { loserId }).success).toBe(true);
    expect(server.hasGameEnded()).toBe(true);
    expect(server.getGameEndResult()).toBe(winnerId);
  });

  it("a player cannot send forfeitGame (server-only)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10 }, { deck: 10 });
    const runtime = testEngine.getServerEngine().getRuntime();
    const actorId = createPlayerId(CANONICAL_PLAYER_ONE);
    const loserId = createPlayerId(CANONICAL_PLAYER_TWO);

    const result = runtime.processCommand(
      {
        commandID: "forged-forfeit",
        move: "forfeitGame",
        input: { args: { winnerId: actorId, loserId, reason: "loss-on-time" } },
      },
      actorId,
      runtime.getCurrentStateID(),
      Date.now(),
      "player",
    );

    expect(result.success).toBe(false);
    expect(result.success ? undefined : result.errorCode).toBe("SERVER_ONLY");
    expect(testEngine.asServer().hasGameEnded()).toBe(false);
  });
});
