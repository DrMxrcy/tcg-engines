import { describe, expect, it } from "bun:test";
import {
  createInMemoryTransportPair,
  createPlayerId,
  PROTOCOL_VERSION,
  type CardInstanceId,
  type ServerMessage,
  type ZoneId,
} from "#core";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../testing/lorcana-multiplayer-test-engine";
import { createMockCharacter } from "../../testing";

/**
 * Plan 195: the manual* debug moves bypass every game rule, so no client may
 * send them. A command from a connection (the server's transport) and a
 * ClientEngine about to send one are refused. The server's own in-process
 * calls (`dispatch`, `asServer().manualX`) are unchanged.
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

function firstCardIn(testEngine: LorcanaMultiplayerTestEngine, zone: string): CardInstanceId {
  const state = testEngine.asServer().getState();
  const cardId = (state.ctx.zones.private.zoneCards[`${zone}:${PLAYER_ONE}`] ?? [])[0];
  if (!cardId) throw new Error(`fixture has no ${zone} card`);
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

describe("manual* debug moves are refused from a client (plan 195)", () => {
  for (const move of MANUAL_MOVES) {
    it(`a client connection cannot send ${move}`, () => {
      const testEngine = createEngine();
      const server = testEngine.asServer();
      const cardId = firstCardIn(testEngine, "deck");
      const { client, server: serverSide } = createInMemoryTransportPair();
      const received: ServerMessage[] = [];
      client.onMessage((message) => received.push(message));
      server.acceptConnection(PLAYER_ONE, serverSide);
      const stateIdBefore = server.getStateID();

      client.send({
        type: "UPDATE_ACTION",
        prevStateID: stateIdBefore,
        command: { commandID: `forged-${move}`, move, input: { args: argsFor(move, cardId) } },
        protocolVersion: PROTOCOL_VERSION,
        matchID: server.getState().ctx.matchID,
      } as never);

      expect(received.at(-1)).toMatchObject({ type: "ERROR", code: "FORBIDDEN" });
      expect(server.getStateID()).toBe(stateIdBefore);
      expect(server.getLore(PLAYER_ONE)).toBe(0);
    });

    it(`a player's ClientEngine refuses ${move} before sending it`, () => {
      const testEngine = createEngine();
      const cardId = firstCardIn(testEngine, "deck");
      const stateIdBefore = testEngine.asServer().getStateID();

      const result = testEngine
        .asPlayerOne()
        .engine.executeMove(move, { args: argsFor(move, cardId) } as never);

      expect(result).toMatchObject({ success: false, code: "SERVER_ONLY" });
      expect(testEngine.asServer().getStateID()).toBe(stateIdBefore);
    });
  }

  it("a player's client cannot move a card with manualMoveCard", () => {
    const testEngine = createEngine();
    const cardId = firstCardIn(testEngine, "deck");

    const result = testEngine.asPlayerOne().manualMoveCard(cardId, `hand:${PLAYER_ONE}` as ZoneId);

    expect(result.success).toBe(false);
    expect(testEngine.asServer().getState().ctx.zones.private.cardIndex[cardId]?.zoneKey).toBe(
      `deck:${PLAYER_ONE}`,
    );
  });

  it("server-side dispatch still runs manual* moves", () => {
    const testEngine = createEngine();
    const server = testEngine.asServer();
    const cardId = firstCardIn(testEngine, "deck");

    expect(
      server.dispatch("manualSetLore", PLAYER_ONE, { playerId: PLAYER_TWO, amount: 5 }),
    ).toBeSuccessfulCommand();
    expect(server.getLore(PLAYER_TWO)).toBe(5);
    expect(
      server.dispatch("manualMoveCard", PLAYER_ONE, {
        cardId,
        targetZoneId: `hand:${PLAYER_ONE}`,
      }),
    ).toBeSuccessfulCommand();
    expect(server.getState().ctx.zones.private.cardIndex[cardId]?.zoneKey).toBe(
      `hand:${PLAYER_ONE}`,
    );
  });

  // Plan 360
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, 1.5, -1, "2"]) {
    it(`refuses ${typeof value} ${value} as damage, lore or ink drops`, () => {
      const hero = createMockCharacter({ id: "manual-hero", name: "Manual Hero", cost: 1 });
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hero] });
      const server = testEngine.asServer();
      const before = server.getStateID();
      const amount = value as number;
      for (const [move, args, errorCode] of [
        [
          "manualSetDamage",
          { cardId: firstCardIn(testEngine, "play"), damage: amount },
          "INVALID_DAMAGE",
        ],
        ["manualSetLore", { playerId: PLAYER_ONE, amount }, "INVALID_LORE"],
        ["manualSetInkDrops", { playerId: PLAYER_ONE, amount }, "INVALID_INK_DROPS"],
      ] as const) {
        expect(server.dispatch(move, PLAYER_ONE, args)).toMatchObject({
          success: false,
          errorCode,
        });
      }
      expect(server.getStateID()).toBe(before);
    });
  }

  it("the server's own manual* methods (test harness, devtools) still work", () => {
    const testEngine = createEngine();
    const server = testEngine.asServer();
    const cardId = firstCardIn(testEngine, "deck");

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
