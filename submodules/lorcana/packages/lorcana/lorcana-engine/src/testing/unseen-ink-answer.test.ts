// Plan 352, CR 7.5.4: a player answers with the slot of facedown ink they never saw.
import { describe, expect, it } from "bun:test";
import {
  PROTOCOL_VERSION,
  createInMemoryTransportPair,
  type AuthoritativeCommandStatus,
  type ClientMessage,
  type ServerMessage,
  type Transport,
} from "#core";
import { chooseIsmctsMove } from "../automation/ismcts-policy";
import { LorcanaClient } from "../lorcana-client";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "./index";

const inkCard = createMockCharacter({ id: "unseen-ink-card", name: "Ink Card", cost: 2 });
const inkTopCard = createMockAction({
  id: "unseen-ink-action",
  name: "Ink The Top Card",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: { type: "put-into-inkwell", source: "top-of-deck", facedown: true, exerted: true },
    },
  ] as never,
});
const returnInk = {
  type: "return-to-hand",
  target: { selector: "chosen", count: 1, owner: "you", zones: ["inkwell"] },
};
const visionary = (effect: object) =>
  createMockCharacter({
    id: "unseen-ink-visionary",
    name: "Visionary",
    cost: 5,
    abilities: [
      {
        id: "unseen-ink-return",
        type: "triggered",
        trigger: { event: "end-turn", on: "YOU", timing: "at" },
        effect,
      },
    ] as never,
  });

const fromPlayer = { sentByPlayer: true };
const slot = `hidden:inkwell:${PLAYER_ONE}:2`;
/** Two known ink cards and one from the deck, with the trigger of the end of turn in the bag. */
const setup = (effect: object) => {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture({
    play: [visionary(effect)],
    hand: [inkTopCard],
    inkwell: [inkCard, inkCard],
    deck: 5,
  });
  const player = engine.asPlayerOne();
  expect(player.playCard(inkTopCard)).toBeSuccessfulCommand();
  const ink = engine.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
  expect(player.passTurn()).toBeSuccessfulCommand();
  return { engine, player, ink };
};
const setupPending = () => {
  const game = setup({ type: "optional", chooser: "CONTROLLER", effect: returnInk });
  expect(game.player.resolveOnlyBag()).toBeSuccessfulCommand();
  expect(game.player.getPendingEffects()).toHaveLength(1);
  return game;
};

describe("the answer that names unseen ink by its slot", () => {
  it("is taken by a trigger that waits in the bag", () => {
    const { engine, player, ink } = setup(returnInk);
    const [bagItem] = engine.getBoard("playerOne").bagEffects;
    expect(JSON.stringify(bagItem)).toContain(slot);
    expect(player.resolveBag(bagItem!.id, { targets: [slot] })).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([ink[2]!]);
  });

  it("a slot the prompt does not offer is refused without naming the card in it", () => {
    const inkTop = { type: "put-into-inkwell", source: "top-of-deck", facedown: true };
    for (const effect of [
      { type: "optional", chooser: "CONTROLLER", effect: inkTop },
      { type: "optional", chooser: "CONTROLLER", effect: returnInk },
      returnInk,
    ]) {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [visionary(effect)], inkwell: [inkCard], deck: 5 },
        { inkwell: [inkCard], deck: 5 },
      );
      const player = engine.asPlayerOne();
      expect(player.passTurn()).toBeSuccessfulCommand();
      const [theirInk] = engine.getCardInstanceIdsInZone("inkwell", PLAYER_TWO);
      const [bagItem] = engine.getBoard("playerOne").bagEffects;
      const params = {
        ...(effect.type === "optional" ? { resolveOptional: true } : {}),
        targets: [`hidden:inkwell:${PLAYER_TWO}:0`],
      };
      const result = engine
        .asServer()
        .validateMove("resolveBag", { args: { bagId: bagItem!.id, params } } as never);
      expect(result.valid).toBe(false);
      expect(JSON.stringify(result)).not.toContain(`${theirInk}`);
      expect(player.resolveBag(bagItem!.id, params as never)).not.toBeSuccessfulCommand();
    }
  });

  it("a refusal is the same for a right and a wrong guess of the card in the slot", () => {
    for (const start of [() => setup(returnInk), setupPending]) {
      const { engine, ink } = start();
      const [bagItem] = engine.getBoard("playerOne").bagEffects;
      const [pending] = engine.getBoard("playerOne").pendingEffects;
      const refusal = (targets: string[]) => {
        const args = bagItem
          ? { bagId: bagItem.id, params: { targets } }
          : { effectId: pending!.id, params: { targets } };
        const result = engine
          .asServer()
          .validateMove(bagItem ? "resolveBag" : "resolveEffect", { args } as never);
        expect(result.valid).toBe(false);
        return result;
      };
      const right = String(ink[2]);
      for (const wrong of ["t999999", String(ink[0])]) {
        expect(refusal([slot, right])).toEqual(refusal([slot, wrong]));
        expect(refusal([right, slot])).toEqual(refusal([wrong, slot]));
        expect(refusal([slot, `|${right}|`])).toEqual(refusal([slot, `|${wrong}|`]));
      }
    }
  });

  it("is the only one a player's message may give: an id is refused, right or wrong", () => {
    for (const start of [() => setup(returnInk), setupPending]) {
      const { engine, ink } = start();
      const server = engine.asServer();
      const [bagItem] = engine.getBoard("playerOne").bagEffects;
      const [pending] = engine.getBoard("playerOne").pendingEffects;
      const { client, server: serverSide } = createInMemoryTransportPair();
      const received: ServerMessage[] = [];
      client.onMessage((message) => received.push(message));
      server.acceptConnection(PLAYER_ONE, serverSide);
      const send = (target: string) => {
        const params = { targets: [target] };
        client.send({
          type: "UPDATE_ACTION",
          prevStateID: server.getStateID(),
          command: {
            commandID: `answer-${target}`,
            move: bagItem ? "resolveBag" : "resolveEffect",
            input: {
              args: bagItem ? { bagId: bagItem.id, params } : { effectId: pending!.id, params },
            },
          },
          protocolVersion: PROTOCOL_VERSION,
          matchID: server.getState().ctx.matchID,
        } as never);
        return received.at(-1);
      };
      const before = server.getStateID();
      const right = send(String(ink[2]));
      const wrong = send(String(engine.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0]));
      expect(right).toMatchObject({ type: "ERROR", code: "INVALID_MOVE" });
      expect(right).toEqual(wrong!);
      expect(server.getStateID()).toBe(before);
      send(slot);
      expect(server.getStateID()).toBeGreaterThan(before);
      expect(engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([ink[2]!]);
    }
  });

  // Plan 372
  it("is the only one a host may pass on for a player: an id is refused, right or wrong", () => {
    for (const start of [() => setup(returnInk), setupPending]) {
      const { engine, ink } = start();
      const server = engine.asServer();
      const [bagItem] = engine.getBoard("playerOne").bagEffects;
      const [pending] = engine.getBoard("playerOne").pendingEffects;
      const send = (target: string) => {
        const params = { targets: [target] };
        return bagItem
          ? server.dispatch("resolveBag", PLAYER_ONE, { bagId: bagItem.id, params }, fromPlayer)
          : server.dispatch(
              "resolveEffect",
              PLAYER_ONE,
              { effectId: pending!.id, params },
              fromPlayer,
            );
      };
      const right = send(String(ink[2]));
      expect(right).toMatchObject({ success: false, errorCode: "INVALID_MOVE" });
      expect(right).toEqual(send(String(engine.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0])));
      expect(send(slot).success).toBe(true);
      expect(engine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([ink[2]!]);
    }
  });

  it("no answer, record or message of such a move tells which ids are ink", () => {
    const { engine, ink } = setup({ type: "gain-lore", amount: 1, target: "CONTROLLER" });
    expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    const server = engine.asServer();
    const { client, server: serverSide } = createInMemoryTransportPair();
    const received: ServerMessage[] = [];
    client.onMessage((message) => received.push(message));
    server.acceptConnection(PLAYER_ONE, serverSide);
    const args = { a: ink[2], b: engine.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0] };
    const moves = server.getMoveHistory().length;
    const result = server.dispatch("passTurn", PLAYER_ONE, args, fromPlayer);
    expect(result.success).toBe(true);
    expect(server.getMoveHistory()[moves]).toMatchObject({ moveId: "passTurn", input: { args } });
    // The trigger that resolves by itself is a later message.
    expect(received.at(-2)).toMatchObject({
      type: "UPDATE_FULL",
      processedCommand: { move: "passTurn", input: { args } },
    });
    expect(JSON.stringify([server.getMoveHistory(), received])).not.toContain("unknown:");
  });

  it("a host can't pass on a server-only move for a player", () => {
    const { engine } = setup(returnInk);
    const server = engine.asServer();
    const before = server.getStateID();
    const lore = { playerId: PLAYER_ONE, amount: 19 };
    const refused = server.dispatch("manualSetLore", PLAYER_ONE, lore, fromPlayer);
    expect(refused).toMatchObject({ success: false, errorCode: "FORBIDDEN" });
    expect(server.getStateID()).toBe(before);
    expect(server.dispatch("manualSetLore", PLAYER_ONE, lore).success).toBe(true);
  });

  it("an id in a field the move does not read gives no answer", () => {
    const replies = [2, "deck"].map((where) => {
      const { engine, ink } = setup({ type: "gain-lore", amount: 1, target: "CONTROLLER" });
      const server = engine.asServer();
      const guess = where === 2 ? ink[2]! : engine.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0]!;
      const { client, server: serverSide } = createInMemoryTransportPair();
      const received: ServerMessage[] = [];
      client.onMessage((message) => received.push(message));
      expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      server.acceptConnection(PLAYER_ONE, serverSide);
      client.send({
        type: "UPDATE_ACTION",
        prevStateID: server.getStateID(),
        command: { commandID: "probe", move: "passTurn", input: { args: { x: guess } } },
        protocolVersion: PROTOCOL_VERSION,
        matchID: server.getState().ctx.matchID,
      } as never);
      const reply = received.at(-1) as { type: string; processedCommand?: { input: unknown } };
      expect(reply.processedCommand?.input).toEqual({ args: { x: guess } });
      return reply.type;
    });
    expect(replies).toEqual(["UPDATE_FULL", "UPDATE_FULL"]);
  });

  it("is sent by a client that shows its own result and knows only its own view", () => {
    const { engine } = setupPending();
    const server = engine.getServerEngine();
    const state = server.getRuntime().getFilteredView({ role: "player", playerID: PLAYER_ONE });
    const sent: ClientMessage[] = [];
    let onMessage: (message: ServerMessage) => void = () => {};
    const status: AuthoritativeCommandStatus = { phase: "idle" };
    const transport: Transport = {
      connect: async () => {},
      disconnect: async () => {},
      send: (message) => {
        sent.push(message);
        if (message.type !== "SYNC_REQUEST") return;
        onMessage({
          type: "SYNC_FULL",
          protocolVersion: message.protocolVersion,
          matchID: message.matchID,
          stateID: state.ctx._stateID,
          canUndo: false,
          state: state as never,
        });
      },
      onMessage: (handler) => {
        onMessage = handler;
      },
      onDisconnect: () => {},
      onError: () => {},
      getState: () => "CONNECTED",
      getAuthoritativeCommandStatus: () => status,
      onAuthoritativeCommandStatusChange: () => () => {},
      requestStateSync: () => {},
    };
    const client = new LorcanaClient({
      seed: "unseen-ink",
      cardsMaps: engine.getCardsMaps(),
      cardCatalog: engine.asServer().staticResources.cards,
      players: state.ctx.playerIds.map((id) => ({ id })),
      playerId: PLAYER_ONE,
      role: "player",
      transport,
      goingFirst: PLAYER_ONE as never,
    });
    client.connectSync();
    const [pending] = client.getBoard().pendingEffects;
    expect(JSON.stringify(pending)).toContain(slot);
    expect(
      client.resolveEffect(pending!.id, { resolveOptional: true, targets: [slot] } as never),
    ).toBeSuccessfulCommand();
    expect(sent.at(-1)).toMatchObject({ type: "UPDATE_ACTION" });
  });

  it("the search bot tries it in every sampled game", () => {
    const { engine, ink } = setupPending();
    const { stats } = chooseIsmctsMove(engine.asServer(), {
      iterations: 40,
      seed: "unseen-ink",
      rolloutMaxTurns: 1,
    });
    const targets = stats.flatMap(({ choice, meanReward }) =>
      choice !== "pass" && "targets" in choice && choice.targets?.length
        ? [{ id: choice.targets[0], meanReward }]
        : [],
    );
    expect(targets.map(({ id }) => String(id)).sort()).toEqual([...ink].map(String).sort());
    // A move that can't be made scores 0; without lore every other one scores one half.
    expect(targets.map(({ meanReward }) => meanReward)).toEqual([0.5, 0.5, 0.5]);
  });
});
