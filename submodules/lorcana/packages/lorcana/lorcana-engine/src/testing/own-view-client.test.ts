// Plan 373: the engine side of a client that gets only what its player may see.
import { describe, expect, it } from "bun:test";
import type { ServerMessage, Transport } from "#core";
import { lorcanaRuntimeConfig } from "../runtime-game";
import { LorcanaClient, LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "./index";
import { createMockAction, createMockCharacter } from "./index";

const card = createMockCharacter({ id: "own-client-card", name: "Card", cost: 1, lore: 2 });
const one = { role: "player", playerID: PLAYER_ONE } as const;

/** Each opponent reveals the top card of their deck when it quests. */
const revealer = createMockCharacter({
  id: "own-client-revealer",
  name: "Revealer",
  cost: 1,
  lore: 1,
  abilities: [
    {
      id: "r",
      type: "triggered",
      trigger: { event: "quest", on: "SELF", timing: "whenever" },
      effect: {
        type: "for-each-opponent",
        effect: {
          type: "scry",
          amount: 1,
          target: "OPPONENT",
          chooser: "OPPONENT",
          revealAll: true,
          destinations: [
            { zone: "hand", min: 0, max: 1, reveal: true },
            { zone: "deck-bottom", remainder: true, reveal: true },
          ],
        },
      },
    },
  ] as never,
});

/** Player one's client on its own view, with a server that never answers a move. */
const setup = (inPlay = card) => {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [inPlay], hand: [card], inkwell: [card], deck: 4 },
    { hand: [card], deck: 4 },
  );
  const server = engine.asServer();
  const full = server.getState();
  const state = lorcanaRuntimeConfig.connectionState!(full as never, one, server.staticResources);
  let onMessage: (message: ServerMessage) => void = () => {};
  const transport = {
    connect: () => {},
    disconnect: () => {},
    send: ({ type }: { type: string }) => {
      if (type === "SYNC_REQUEST") {
        onMessage({
          type: "SYNC_FULL",
          stateID: full.ctx._stateID,
          canUndo: false,
          state,
        } as never);
      }
    },
    onMessage: (handler: typeof onMessage) => {
      onMessage = handler;
    },
    onDisconnect: () => {},
    onError: () => {},
    getState: () => "CONNECTED",
    getAuthoritativeCommandStatus: () => ({ phase: "idle" }),
    onAuthoritativeCommandStatusChange: () => () => {},
    requestStateSync: () => {},
  } as unknown as Transport;
  const client = new LorcanaClient({
    seed: "own-client",
    cardsMaps: engine.getCardsMaps(),
    cardCatalog: server.staticResources.cards,
    players: full.ctx.playerIds.map((id) => ({ id })),
    playerId: PLAYER_ONE,
    role: "player",
    transport,
    goingFirst: PLAYER_ONE as never,
  });
  client.connectSync();
  return { client, engine, full, state };
};

describe("a client on its own view", () => {
  it("gets every card, the hidden ones as slots in no telling order", () => {
    const { engine, full, state } = setup();
    const { zoneCards, cardIndex } = state.ctx.zones.private;
    for (const [zone, cards] of Object.entries(full.ctx.zones.private.zoneCards)) {
      expect(zoneCards[zone]).toHaveLength(cards.length);
      for (const [index, id] of zoneCards[zone]!.entries()) {
        expect(cardIndex[id]).toMatchObject({ zoneKey: zone, index });
      }
    }
    const text = JSON.stringify(state);
    const hidden = [
      ...engine.getCardInstanceIdsInZone("hand", PLAYER_TWO),
      ...engine.getCardInstanceIdsInZone("deck", PLAYER_ONE),
      ...engine.getCardInstanceIdsInZone("deck", PLAYER_TWO),
    ];
    expect(hidden.filter((id) => text.includes(`"${id}"`))).toEqual([]);
    expect(state.ctx.random).toMatchObject({ seed: "", draws: 0 });
  });

  it("shows a move at once only when it can name every card that moves", () => {
    const quest = setup().client;
    expect(quest.quest(card)).toBeSuccessfulCommand();
    expect(quest.getBoard().players[PLAYER_ONE]!.lore).toBe(2);

    // It looks at the opponent's top card: the client can't say which one.
    const look = setup(revealer).client;
    expect(look.quest(revealer)).toBeSuccessfulCommand();
    expect(look.getBoard().players[PLAYER_ONE]!.lore).toBe(0);

    // The opponent draws a card: the client waits for the server.
    const pass = setup().client;
    expect(pass.passTurn()).toBeSuccessfulCommand();
    expect(pass.getBoard().turnPlayer).toBe(PLAYER_ONE as never);
  });

  it("gives the bot the slot of its own unseen ink as an answer", () => {
    const inkThenReturn = createMockAction({
      id: "own-client-ink",
      name: "Ink",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "sequence",
            steps: [
              { type: "put-into-inkwell", source: "top-of-deck", facedown: true },
              {
                type: "return-to-hand",
                target: { selector: "chosen", count: 1, owner: "you", zones: ["inkwell"] },
              },
            ],
          },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [inkThenReturn], deck: 4 },
      { deck: 4 },
      { filterConnections: true },
    );
    const client = engine.asPlayerOne();
    expect(client.playCard(inkThenReturn)).toBeSuccessfulCommand();
    expect(engine.asServer().getState().G.pendingEffects).toHaveLength(1);
    const [offer] = client.enumerateAutomatedActions().candidates;
    expect(offer).toMatchObject({ targets: [`hidden:inkwell:${PLAYER_ONE}:0`] });
    expect(client.takeAutomatedAction().finalResult.success).toBe(true);
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
  });

  it("does not keep a move from the others when it fails on it", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [card], deck: 4 },
      { deck: 4 },
      { filterConnections: true },
    );
    engine.asPlayerOne().engine.onStateUpdate(() => {
      throw new Error("client one failed");
    });
    const seen: number[] = [];
    engine.asServer().onStateUpdate((stateID) => seen.push(stateID));
    expect(() => engine.asServer().engine.executeMove("passTurn", { args: {} })).toThrow(
      "client one failed",
    );
    expect(engine.asPlayerTwo().getBoard().turnPlayer).toBe(PLAYER_TWO as never);
    expect(seen).toHaveLength(1);
  });
});
