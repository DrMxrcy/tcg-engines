import { describe, expect, it } from "bun:test";
import { createPlayerId, type CardInstanceId, type ZoneId } from "#core";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../testing/lorcana-multiplayer-test-engine";

/**
 * Plan 195: the manual* debug moves bypass every game rule. A seated player
 * must never reach them (a client command is processed with
 * `actorRole = "player"`, as is `LorcanaServer.dispatch`, the path the
 * server adapter uses for client moves). The server's own convenience methods
 * (`asServer().manualSetLore(...)`, the test harness and devtools path) run them
 * with `actorRole = "judge"` and keep working.
 */
const PLAYER_ONE = createPlayerId(CANONICAL_PLAYER_ONE);
const PLAYER_TWO = createPlayerId(CANONICAL_PLAYER_TWO);

const MANUAL_MOVES = [
  "manualMoveCard",
  "manualExertCard",
  "manualReadyCard",
  "manualDryCard",
  "manualSetDamage",
  "manualSetLore",
  "manualSetInkDrops",
  "manualShuffleDeck",
  "manualPassTurn",
] as const;

function createEngine() {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10 }, { deck: 10 });
}

function firstDeckCard(testEngine: LorcanaMultiplayerTestEngine): CardInstanceId {
  const state = testEngine.asServer().getState();
  const deck = state.ctx.zones.private.zoneCards[`deck:${PLAYER_ONE}`] ?? [];
  const cardId = deck[0];
  if (!cardId) throw new Error("fixture has no deck card");
  return cardId as CardInstanceId;
}

function argsFor(move: (typeof MANUAL_MOVES)[number], cardId: CardInstanceId) {
  switch (move) {
    case "manualMoveCard":
      return { cardId, targetZoneId: `hand:${PLAYER_ONE}` as ZoneId };
    case "manualSetDamage":
      return { cardId, damage: 1 };
    case "manualSetLore":
    case "manualSetInkDrops":
      return { playerId: PLAYER_ONE, amount: 20 };
    case "manualShuffleDeck":
      return { playerId: PLAYER_ONE };
    case "manualPassTurn":
      return {};
    default:
      return { cardId };
  }
}

describe("manual* debug moves are server-only (plan 195)", () => {
  for (const move of MANUAL_MOVES) {
    it(`a player cannot send ${move}`, () => {
      const testEngine = createEngine();
      const runtime = testEngine.getServerEngine().getRuntime();
      const cardId = firstDeckCard(testEngine);
      const stateIdBefore = runtime.getCurrentStateID();

      const result = runtime.processCommand(
        { commandID: `forged-${move}`, move, input: { args: argsFor(move, cardId) } },
        PLAYER_ONE,
        stateIdBefore,
        Date.now(),
        "player",
      );

      expect(result.success).toBe(false);
      expect(result.success ? undefined : result.errorCode).toBe("SERVER_ONLY");
      expect(runtime.getCurrentStateID()).toBe(stateIdBefore);
    });
  }

  it("LorcanaServer.dispatch (the client-move path) refuses manualSetLore", () => {
    const testEngine = createEngine();
    const server = testEngine.asServer();

    const result = server.dispatch("manualSetLore", PLAYER_ONE, {
      playerId: PLAYER_ONE,
      amount: 20,
    });

    expect(result.success).toBe(false);
    expect(result.success ? undefined : result.errorCode).toBe("SERVER_ONLY");
    expect(server.getLore(PLAYER_ONE)).toBe(0);
    expect(server.hasGameEnded()).toBe(false);
  });

  it("a player's client cannot move a card with manualMoveCard", () => {
    const testEngine = createEngine();
    const cardId = firstDeckCard(testEngine);

    const result = testEngine
      .asPlayerOne()
      .manualMoveCard(cardId, `hand:${PLAYER_ONE}` as ZoneId);

    expect(result.success).toBe(false);
    expect(testEngine.asServer().getState().ctx.zones.private.cardIndex[cardId]?.zoneKey).toBe(
      `deck:${PLAYER_ONE}`,
    );
  });

  it("a player's legal moves never list a manual* move", () => {
    const testEngine = createEngine();
    const runtime = testEngine.getServerEngine().getRuntime();

    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      const legal = runtime.enumerateMovesForPlayer(playerId, "player");
      expect(legal.filter((move) => String(move).startsWith("manual"))).toEqual([]);
    }
    expect(runtime.enumerateMovesForPlayer(PLAYER_ONE, "judge")).toContain("manualSetLore");
  });

  it("the server's own manual* methods (test harness, devtools) still work", () => {
    const testEngine = createEngine();
    const server = testEngine.asServer();
    const cardId = firstDeckCard(testEngine);

    expect(server.manualSetLore(PLAYER_TWO, 5)).toBeSuccessfulCommand();
    expect(server.getLore(PLAYER_TWO)).toBe(5);
    expect(server.manualSetInkDrops(PLAYER_ONE, 2)).toBeSuccessfulCommand();
    expect(testEngine.getInkDrops(PLAYER_ONE)).toBe(2);
    expect(server.manualShuffleDeck(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(server.manualMoveCard(cardId, `play:${PLAYER_ONE}` as ZoneId)).toBeSuccessfulCommand();
    expect(server.manualExertCard(cardId)).toBeSuccessfulCommand();
    expect(server.manualReadyCard(cardId)).toBeSuccessfulCommand();
    expect(server.manualDryCard(cardId)).toBeSuccessfulCommand();
    expect(server.manualSetDamage(cardId, 1)).toBeSuccessfulCommand();
    expect(server.manualPassTurn()).toBeSuccessfulCommand();
  });
});
