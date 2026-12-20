import { describe, expect, it } from "bun:test";
import type { CardInstanceId, CommandResult, PlayerId } from "#core";
import type { Effect } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "../../../testing";
import type { LorcanaMatchState, PendingActionEffect } from "../../../types";

describe("concede", () => {
  it("ends the game and emits a concede log entry", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 1 }, { deck: 1 });

    expect(engine.asPlayerOne().concede(PLAYER_ONE).success).toBe(true);
    expect(engine.asServer().isGameOver()).toBe(true);
    expect(engine.asServer().getWinner()).toBe(PLAYER_TWO);

    const concedeEntry = engine
      .getServerEngine()
      .getRuntime()
      .getMoveLogHistory()
      .find((log) => log.moveType === "concede");
    expect(concedeEntry).toMatchObject({
      moveType: "concede",
      playerId: PLAYER_ONE,
    });
  });

  it("allows conceding while a pending effect is waiting on a non-priority chooser", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 1 }, { deck: 2 });
    const state = engine.asServer().getState() as LorcanaMatchState;
    const sourceId = "pending-concede-source" as CardInstanceId;

    state.ctx.priority.holder = PLAYER_ONE;
    state.ctx.priority.windowOpen = true;
    state.ctx.priority.pendingChoice = {
      type: "action-effect",
      playerID: PLAYER_TWO,
      requestID: "pending:concede:1",
    };
    state.G.pendingEffects = [
      {
        id: "pending:concede:1",
        type: "action-effect",
        kind: "name-card-selection",
        sourceId,
        sourceCardId: sourceId,
        controllerId: PLAYER_ONE,
        chooserId: PLAYER_TWO,
        cardPlayed: {
          playerId: PLAYER_ONE,
          cardId: sourceId,
          cardType: "action",
          costType: "standard",
        },
        effect: {
          type: "name-a-card",
        } satisfies Effect,
        resolutionInput: {},
      } satisfies PendingActionEffect,
    ];

    engine.loadState(state);

    expect(engine.asServer().concede(PLAYER_TWO).success).toBe(true);
    expect(engine.asServer().isGameOver()).toBe(true);
    expect(engine.asServer().getWinner()).toBe(PLAYER_ONE);
  });

  describe("a player can only concede for themselves (CR 2.3.3.4)", () => {
    const third = "player_three" as PlayerId;

    // What a connected client sends: the server takes the actor from the
    // connection, the conceding player from the payload.
    function sendConcedeAs(
      engine: LorcanaMultiplayerTestEngine,
      actorId: PlayerId,
      playerId: PlayerId,
    ): CommandResult {
      const runtime = engine.getServerEngine().getRuntime();
      return runtime.processCommand(
        {
          commandID: `concede-${actorId}-${playerId}`,
          move: "concede",
          input: { args: { playerId } },
        },
        actorId,
        runtime.getCurrentStateID(),
        Date.now(),
        "player",
      );
    }

    it("rejects a concede sent for the opponent in a two-player game", () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 1 }, { deck: 1 });

      const result = sendConcedeAs(engine, PLAYER_ONE, PLAYER_TWO);

      expect(result.success).toBe(false);
      expect(result.success ? undefined : result.errorCode).toBe("NOT_OWN_CONCEDE");
      expect(engine.asServer().isGameOver()).toBe(false);
    });

    it("rejects a concede sent for another player in a three-player game", () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 2 },
        { deck: 2 },
        { additionalPlayers: { [third]: { deck: 2 } } },
      );

      expect(sendConcedeAs(engine, PLAYER_TWO, third).success).toBe(false);
      expect(sendConcedeAs(engine, third, PLAYER_ONE).success).toBe(false);
      expect(engine.asServer().isGameOver()).toBe(false);
      expect(engine.getBoard("authoritative").removedPlayers ?? []).toEqual([]);

      // The player's own concede still works: they leave and the game goes on.
      expect(sendConcedeAs(engine, third, third).success).toBe(true);
      expect(engine.getBoard("authoritative").removedPlayers).toEqual([third]);
      expect(engine.asServer().isGameOver()).toBe(false);
    });

    it("own concede from the connection ends a two-player game for the opponent", () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 1 }, { deck: 1 });

      expect(sendConcedeAs(engine, PLAYER_TWO, PLAYER_TWO).success).toBe(true);
      expect(engine.asServer().isGameOver()).toBe(true);
      expect(engine.asServer().getWinner()).toBe(PLAYER_ONE);
    });
  });
});
