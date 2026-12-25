// Plan 370: a connection gets what its player may see, not the whole game.
import { describe, expect, it } from "bun:test";
import {
  PROTOCOL_VERSION,
  createInMemoryTransportPair,
  type PlayerId,
  type ServerMessage,
} from "#core";
import { LorcanaServer } from "../lorcana-server";
import { lorcanaRuntimeConfig } from "../runtime-game";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "./index";

const card = createMockCharacter({
  id: "connection-view-card",
  name: "Card",
  cost: 1,
  inkable: true,
});

/** A server as a host makes it, in the state of a fixture, with every connection open. */
const open = (engine: LorcanaMultiplayerTestEngine, filterConnections?: false) => {
  const state = engine.asServer().getState();
  const cardsMaps = engine.getCardsMaps();
  const server = new LorcanaServer({
    seed: "connection-view",
    goingFirst: PLAYER_ONE as PlayerId,
    cardCatalog: engine.asServer().staticResources.cards,
    players: state.ctx.playerIds.map((id) => ({ id })),
    cardsMaps,
    filterConnections,
  });
  server.restoreAuthoritativeSnapshot({ state, cardsMaps } as never);
  const connect = (id: string) => {
    const pair = createInMemoryTransportPair();
    const received: ServerMessage[] = [];
    pair.client.onMessage((message) => received.push(message));
    server.acceptConnection(id, pair.server);
    const send = (move: string, args: object) =>
      pair.client.send({
        type: "UPDATE_ACTION",
        prevStateID: server.getStateID(),
        command: { commandID: `${id}-${move}`, move, input: { args } },
        protocolVersion: PROTOCOL_VERSION,
        matchID: server.getState().ctx.matchID,
      } as never);
    return { send, last: () => received.at(-1) as ServerMessage };
  };
  const ids = (zone: "hand" | "deck" | "inkwell" | "play", player: string) =>
    (server.getState().ctx.zones.private.zoneCards[`${zone}:${player}`] ?? []).map(String);
  return {
    ids,
    server,
    one: connect(PLAYER_ONE),
    two: connect(PLAYER_TWO),
    spectator: connect("spectator"),
  };
};
const named = (message: ServerMessage, ids: string[]) => {
  const text = JSON.stringify(message);
  return ids.filter((id) => text.includes(id));
};

const playing = { hand: [card, card], inkwell: [card], deck: 4 };
const setup = () => open(LorcanaMultiplayerTestEngine.createWithFixture(playing, playing));

describe("what a connection receives", () => {
  it("is the full state only when the host asks for it", () => {
    const { ids, server, two } = open(
      LorcanaMultiplayerTestEngine.createWithFixture(playing, playing),
      false,
    );
    const hand = ids("hand", PLAYER_ONE);
    server.dispatch("passTurn", PLAYER_ONE, {});
    expect(named(two.last(), hand)).toEqual(hand);
  });

  it("names no card its player can't see", () => {
    const { ids, one, two, spectator } = setup();
    const [hand1, hand2] = [ids("hand", PLAYER_ONE), ids("hand", PLAYER_TWO)];
    const [ink1, ink2] = [ids("inkwell", PLAYER_ONE), ids("inkwell", PLAYER_TWO)];
    const decks = [...ids("deck", PLAYER_ONE), ...ids("deck", PLAYER_TWO)];
    for (const { last } of [one, two, spectator]) expect(last().type).toBe("SYNC_FULL");
    expect(named(one.last(), [...hand2, ...ink2, ...decks])).toEqual([]);
    expect(named(two.last(), [...hand1, ...ink1, ...decks])).toEqual([]);
    expect(named(spectator.last(), [...hand1, ...hand2, ...ink1, ...ink2, ...decks])).toEqual([]);
    expect(named(one.last(), hand1)).toEqual(hand1);
    expect(named(two.last(), hand2)).toEqual(hand2);
  });

  it("does not name the cards another player puts back in a mulligan", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: 0, deck: Array.from({ length: 20 }, () => card) },
      { hand: 0, deck: Array.from({ length: 20 }, () => card) },
      { skipPreGame: false },
    );
    expect(engine.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
    const { ids, one, two, spectator } = open(engine);
    const before = [...ids("hand", PLAYER_ONE), ...ids("deck", PLAYER_ONE)];
    const cardsToMulligan = ids("hand", PLAYER_ONE).slice(0, 2);
    one.send("alterHand", { playerId: PLAYER_ONE, cardsToMulligan });
    expect(one.last()).toMatchObject({
      type: "UPDATE_FULL",
      processedCommand: { input: { args: { cardsToMulligan } } },
    });
    for (const { last } of [two, spectator]) {
      expect(last()).toMatchObject({
        type: "UPDATE_FULL",
        processedCommand: { input: { args: { cardsToMulligan: ["hidden:card", "hidden:card"] } } },
      });
      expect(named(last(), before)).toEqual([]);
    }
  });

  it("does not name cards a host's own command or an animation holds", () => {
    const { ids, server, one, two } = setup();
    const config = server.engine.getRuntime().getRuntimeConfig();
    const [mine] = ids("hand", PLAYER_ONE);
    const [deckCard] = ids("deck", PLAYER_ONE);
    config.derivePacketAnimations = () => [
      { id: "a", kind: "test", payload: { mine, deckCard } } as never,
    ];
    server.dispatch("passTurn", PLAYER_ONE, { x: deckCard });
    for (const { last } of [one, two]) {
      expect(last()).toMatchObject({
        type: "UPDATE_FULL",
        processedCommand: { input: { args: { x: "hidden:card" } } },
      });
    }
    expect(one.last()).toMatchObject({ animations: [{ payload: { mine } }] });
    expect(two.last()).toMatchObject({ animations: [{ payload: { mine: "hidden:card" } }] });
    expect(named(two.last(), [mine!, deckCard!])).toEqual([]);
  });

  it("repeats to a player what they sent through the host, and to nobody else", () => {
    const { ids, server, one, two } = setup();
    const [x] = ids("deck", PLAYER_ONE);
    server.dispatch("passTurn", PLAYER_ONE, { x }, { sentByPlayer: true });
    expect(one.last()).toMatchObject({ processedCommand: { input: { args: { x } } } });
    expect(two.last()).toMatchObject({
      processedCommand: { input: { args: { x: "hidden:card" } } },
    });
  });

  it("still names a card its viewer saw before the move hid it, in the message", () => {
    const { ids, server, two } = open(
      LorcanaMultiplayerTestEngine.createWithFixture({ play: [card], deck: 4 }, { deck: 4 }),
    );
    const cardId = ids("play", PLAYER_ONE)[0]!;
    const targetZoneId = `hand:${PLAYER_ONE}`;
    expect(server.dispatch("manualMoveCard", PLAYER_ONE, { cardId, targetZoneId }).success).toBe(
      true,
    );
    expect(two.last()).toMatchObject({ processedCommand: { input: { args: { cardId } } } });
    expect(named({ ...two.last(), processedCommand: undefined } as never, [cardId])).toEqual([]);
  });

  it("still names a card its viewer saw before the move hid it", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [card] }, {});
    const [seen] = engine.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const before = engine.asServer().getState();
    expect(engine.asServer().manualMoveCard(seen!, "hand:player_one" as never).success).toBe(true);
    const after = engine.asServer().getState();
    const mask = (...states: object[]) =>
      lorcanaRuntimeConfig.maskForViewer!(
        states as never,
        { role: "player", playerID: PLAYER_TWO },
        { seen },
      );
    expect(mask(before, after)).toEqual({ seen });
    expect(mask(after, after)).toEqual({ seen: "hidden:card" });
  });

  it("names a card that is played to everyone", () => {
    const { ids, one, two, spectator } = setup();
    const [played] = ids("hand", PLAYER_ONE);
    one.send("playCard", { cardId: played, cost: "standard" });
    for (const { last } of [two, spectator]) {
      expect(last()).toMatchObject({
        type: "UPDATE_FULL",
        processedCommand: { input: { args: { cardId: played } } },
      });
      expect(named(last(), [played!])).toEqual([played!]);
    }
  });

  it("charges the play for a wrong guess at a deck, and tells nobody else what was guessed", () => {
    const look = createMockAction({
      id: "connection-view-look",
      name: "Look",
      cost: 1,
      abilities: [
        {
          type: "action",
          effect: {
            type: "scry",
            amount: 2,
            target: "CONTROLLER",
            destinations: [
              { zone: "hand", min: 1, max: 1 },
              { zone: "deck-bottom", remainder: true },
            ],
          },
        },
      ] as never,
    });
    const { ids, one, two, server } = open(
      LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [look], inkwell: [card], deck: 6 },
        playing,
      ),
    );
    const guess = ids("deck", PLAYER_ONE).slice(0, 2);
    const [cardId] = ids("hand", PLAYER_ONE);
    one.send("playCard", {
      cardId,
      cost: "standard",
      destinations: [
        { zone: "hand", cards: [guess[0]] },
        { zone: "deck-bottom", cards: [guess[1]] },
      ],
    });
    expect(server.getState().G.pendingEffects).toHaveLength(1);
    expect(ids("hand", PLAYER_ONE)).toHaveLength(0);
    expect(one.last()).toMatchObject({ type: "UPDATE_FULL", canUndo: false });
    expect(two.last()).toMatchObject({ type: "UPDATE_FULL" });
    expect(named(two.last(), guess)).toEqual([]);
  });
});
