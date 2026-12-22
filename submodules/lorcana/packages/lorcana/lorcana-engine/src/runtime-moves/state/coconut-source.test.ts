// Coconut format: each player may have one Coconut, a card outside the game
// whose abilities are always on. Rulings (roadmap plan 152): Q1 a Coconut is not
// a card in any zone of the game, is never in play and can't be chosen, targeted
// or removed by card effects; its abilities are always on. Q2 (CR 9.2.3) it
// stops working when its player leaves the game. Q15 a "once during your turn"
// ability with no printed cost is used whenever an activated ability could be.
// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3: a player who leaves the game takes all of their cards and effects with them.

import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type CardInstanceId, type PlayerId } from "#core";
import { LorcanaServer } from "../../lorcana-server";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "../../testing";
import type { LorcanaMatchRulesInput, LorcanaMatchState } from "../../types";
import { buildEngineBoardProjection } from "../../core/engine/projection";
import { compactCoreNetworkView, normalizeNetworkView } from "../../core/runtime/network-state";
import { buildZoneRegistry } from "../../core/runtime/zone-registry";
import type { MatchStaticResources, MatchState } from "#core";
import { lorcanaRuntimeConfig } from "../../runtime-game/definition";
import { lorcanaRuntimeZones } from "../../zones";
import { placeCoconuts, validateCoconutRule } from "./coconut-source";

const third = "player_three" as PlayerId;
const COCONUT_ZONE = "command";

/** A mock Coconut with one static, one triggered and one activated ability. */
const mockCoconut = createMockCharacter({
  id: "mock-coconut",
  name: "Mock Coconut",
  cost: 0,
  abilities: [
    {
      id: "mock-coconut-static",
      name: "COCO STRENGTH",
      text: "COCO STRENGTH Your characters get +1 {S}.",
      type: "static",
      effect: { type: "modify-stat", stat: "strength", modifier: 1, target: "YOUR_CHARACTERS" },
    },
    {
      id: "mock-coconut-trigger",
      name: "COCO LORE",
      text: "COCO LORE Whenever you play a character, gain 1 lore.",
      type: "triggered",
      trigger: {
        event: "play",
        on: { cardType: "character", controller: "you" },
        timing: "whenever",
      },
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
    {
      id: "mock-coconut-activated",
      name: "COCO DRAW",
      text: "COCO DRAW Once during your turn, draw a card.",
      type: "activated",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: { type: "draw", amount: 1, target: "CONTROLLER" },
    },
  ],
});

/** A Coconut whose static ability weakens the other players' characters. */
const weakeningCoconut = createMockCharacter({
  id: "mock-coconut-weakening",
  name: "Weakening Coconut",
  cost: 0,
  abilities: [
    {
      id: "mock-coconut-weakening-static",
      name: "COCO WEAKEN",
      text: "COCO WEAKEN Opposing characters get -1 {S}.",
      type: "static",
      effect: {
        type: "modify-stat",
        stat: "strength",
        modifier: -1,
        target: "ALL_OPPOSING_CHARACTERS",
      },
    },
  ],
});

/** A Coconut whose ability needs the Coconut itself to be exerted. */
const exertingCoconut = createMockCharacter({
  id: "mock-coconut-exerting",
  name: "Exerting Coconut",
  cost: 0,
  abilities: [
    {
      id: "mock-coconut-exerting-activated",
      name: "COCO EXERT",
      text: "COCO EXERT {E} - Draw a card.",
      type: "activated",
      cost: { exert: true },
      effect: { type: "draw", amount: 1, target: "CONTROLLER" },
    },
  ],
});

const hero = createMockCharacter({ id: "coconut-hero", name: "Hero", cost: 1, strength: 2 });
const banishChosen = createMockAction({
  id: "coconut-banish-chosen",
  name: "Banish Chosen",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "banish", target: "CHOSEN_CHARACTER" } }],
});
const banishAll = createMockAction({
  id: "coconut-banish-all",
  name: "Banish All",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "banish", target: "ALL_CHARACTERS" } }],
});

function commandZone(g: LorcanaMultiplayerTestEngine, playerId: string): CardInstanceId[] {
  const state = g.getAuthoritativeState() as unknown as LorcanaMatchState;
  return (state.ctx.zones.private.zoneCards[`${COCONUT_ZONE}:${playerId}`] ??
    []) as CardInstanceId[];
}

function coconutOf(g: LorcanaMultiplayerTestEngine, playerId: string): CardInstanceId {
  const [coconutId] = commandZone(g, playerId);
  expect(coconutId).toBeDefined();
  return coconutId!;
}

function strengthOf(g: LorcanaMultiplayerTestEngine, cardId: CardInstanceId): number {
  return g.getCardByInstance(cardId).strength ?? 0;
}

const filler = createMockCharacter({ id: "coconut-setup-filler", name: "Filler", cost: 1 });

function createServer(matchRules?: LorcanaMatchRulesInput) {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = { [PLAYER_ONE]: [], [PLAYER_TWO]: [] };
  for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
    for (let index = 0; index < 20; index++) {
      const instanceId = `${playerId}-card-${index}`;
      cardInstances[instanceId] = filler.id;
      owners[playerId]!.push(instanceId);
    }
    cardInstances[`${playerId}-coconut`] = mockCoconut.id;
    owners[playerId]!.push(`${playerId}-coconut`);
  }
  return new LorcanaServer({
    seed: "coconut-setup",
    matchID: "coconut-setup-match",
    gameID: "coconut-setup-game",
    goingFirst: PLAYER_ONE as PlayerId,
    cardCatalog: createRecordCardCatalog("coconut-setup-cards", {
      [filler.id]: filler,
      [mockCoconut.id]: mockCoconut,
    }),
    players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
    cardsMaps: { cardInstances, owners },
    ...(matchRules ? { matchRules } : {}),
  });
}

describe("Coconut source: setup (matchRules.coconut)", () => {
  const BOTH = {
    coconut: {
      cardIds: { [PLAYER_ONE]: `${PLAYER_ONE}-coconut`, [PLAYER_TWO]: `${PLAYER_TWO}-coconut` },
    },
  } satisfies LorcanaMatchRulesInput;

  it("puts each player's Coconut outside the deck before opening hands are drawn", () => {
    const server = createServer(BOTH);
    const created = server.getState() as LorcanaMatchState;
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      const coconutId = `${playerId}-coconut`;
      const zones = created.ctx.zones;
      expect(zones.private.zoneCards[`command:${playerId}`]).toEqual([coconutId]);
      expect(zones.private.cardIndex[coconutId]).toMatchObject({
        zoneKey: `command:${playerId}`,
        ownerID: playerId,
        controllerID: playerId,
      });
      expect(zones.private.zoneCards[`deck:${playerId}`]).toHaveLength(20);
      expect(zones.private.zoneCards[`deck:${playerId}`]).not.toContain(coconutId);
      expect(zones.public.zoneSummaries[`deck:${playerId}`]?.count).toBe(20);
      expect(zones.public.zoneSummaries[`command:${playerId}`]?.count).toBe(1);
    }
    // The Coconut's id is not written into G.
    expect(JSON.stringify(created.G)).not.toContain("-coconut");

    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    const dealt = server.getState() as LorcanaMatchState;
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      expect(dealt.ctx.zones.private.zoneCards[`hand:${playerId}`]).toHaveLength(7);
      expect(dealt.ctx.zones.private.zoneCards[`deck:${playerId}`]).toHaveLength(13);
      expect(dealt.ctx.zones.private.zoneCards[`command:${playerId}`]).toEqual([
        `${playerId}-coconut`,
      ]);
    }
  });

  it("a player may play without a Coconut", () => {
    const server = createServer({
      coconut: { cardIds: { [PLAYER_ONE]: `${PLAYER_ONE}-coconut` } },
    });
    const state = server.getState() as LorcanaMatchState;
    expect(state.ctx.zones.private.zoneCards[`command:${PLAYER_ONE}`]).toHaveLength(1);
    expect(state.ctx.zones.private.zoneCards[`command:${PLAYER_TWO}`] ?? []).toHaveLength(0);
    expect(state.ctx.zones.private.zoneCards[`deck:${PLAYER_TWO}`]).toHaveLength(21);
  });

  it("a match without Coconuts has no Coconut zone in its state", () => {
    for (const server of [createServer(), createServer({})]) {
      const state = server.getState() as LorcanaMatchState;
      const zoneKeys = [
        ...Object.keys(state.ctx.zones.private.zoneCards),
        ...Object.keys(state.ctx.zones.public.zoneSummaries),
      ];
      expect(zoneKeys.filter((key) => key.startsWith("command"))).toEqual([]);
    }
  });

  it("rejects a Coconut that is not a card of that player", () => {
    expect(() =>
      createServer({ coconut: { cardIds: { [PLAYER_ONE]: `${PLAYER_TWO}-coconut` } } }),
    ).toThrow("matchRules.coconut");
    expect(() =>
      createServer({ coconut: { cardIds: { player_nine: `${PLAYER_ONE}-coconut` } } }),
    ).toThrow("unknown player");
    expect(() =>
      createServer({ coconut: { cardIds: { [PLAYER_ONE]: 7 as unknown as string } } }),
    ).toThrow("matchRules.coconut");
  });
});

describe("Coconut source: setup checks", () => {
  it("rejects a Coconut also named as starting ink", () => {
    expect(() =>
      createServer({
        coconut: { cardIds: { [PLAYER_ONE]: `${PLAYER_ONE}-coconut` } },
        startingInkwell: {
          source: "card-ids",
          cardIds: { [PLAYER_ONE]: [`${PLAYER_ONE}-coconut`] },
        },
      }),
    ).toThrow("startingInkwell");
  });

  it("rejects one card given as the Coconut of two players", () => {
    const owners = { [PLAYER_ONE]: ["shared"], [PLAYER_TWO]: ["shared"] };
    expect(() =>
      validateCoconutRule(
        { cardIds: { [PLAYER_ONE]: "shared", [PLAYER_TWO]: "shared" } },
        [PLAYER_ONE, PLAYER_TWO],
        owners,
      ),
    ).toThrow("twice");
  });

  it("throws when the Coconut is not in its player's deck at setup", () => {
    const draft = {
      ctx: {
        zones: {
          private: {
            zoneCards: { [`deck:${PLAYER_ONE}`]: ["other"] },
            cardIndex: {},
            cardMeta: {},
          },
          public: { zoneSummaries: {} },
        },
      },
    } as unknown as Parameters<typeof placeCoconuts>[0];
    expect(() =>
      placeCoconuts(draft, [PLAYER_ONE], { cardIds: { [PLAYER_ONE]: "missing" } }),
    ).toThrow("not in the deck");
  });
});

describe("Coconut source: cards a Coconut brings from outside the game (ruling Q4)", () => {
  function collectionZone(g: LorcanaMultiplayerTestEngine, playerId: string) {
    return g.getAuthoritativeState().ctx.zones.private.zoneCards[`collection:${playerId}`] ?? [];
  }

  const coconutId = `${PLAYER_ONE}-coconut`;
  const withCollection = (cardIds: string[], owner: string = PLAYER_ONE) =>
    ({
      coconut: {
        cardIds: { [PLAYER_ONE]: coconutId },
        collectionCardIds: { [owner]: cardIds },
      },
    }) satisfies LorcanaMatchRulesInput;

  it("are taken out of the deck, shown to every viewer, and off the board zones", () => {
    const cardId = `${PLAYER_ONE}-card-0`;
    const server = createServer(withCollection([cardId]));
    const zones = (server.getState() as LorcanaMatchState).ctx.zones;
    expect(zones.private.zoneCards[`collection:${PLAYER_ONE}`]).toEqual([cardId]);
    expect(zones.private.zoneCards[`command:${PLAYER_ONE}`]).toEqual([coconutId]);
    expect(zones.private.zoneCards[`deck:${PLAYER_ONE}`]).toHaveLength(19);
    expect(zones.private.zoneCards[`deck:${PLAYER_ONE}`]).not.toContain(cardId);

    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, collection: [filler], deck: 5 },
      { deck: 5 },
    );
    const [mine] = collectionZone(g, PLAYER_ONE);
    for (const viewer of ["playerOne", "playerTwo"] as const) {
      const board = g.getBoard(viewer);
      expect(board.players[PLAYER_ONE as PlayerId]?.collection).toEqual([mine!]);
      expect(board.players[PLAYER_TWO as PlayerId]?.collection).toBeUndefined();
      expect(board.players[PLAYER_ONE as PlayerId]?.play).toEqual([]);
    }
  });

  it("rejects a card that is not the player's, is named twice, or has no Coconut with it", () => {
    expect(() => createServer(withCollection([`${PLAYER_TWO}-card-0`]))).toThrow(
      "is not a card of",
    );
    expect(() => createServer(withCollection([coconutId]))).toThrow("twice or as a Coconut");
    expect(() => createServer(withCollection([`${PLAYER_TWO}-card-0`], PLAYER_TWO))).toThrow(
      "has no Coconut",
    );
    expect(() => createServer(withCollection([`${PLAYER_ONE}-card-0`], "player_nine"))).toThrow(
      "unknown player",
    );
  });

  it("leave the game with their player", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 5 },
      { coconut: mockCoconut, collection: [filler], deck: 5 },
      { additionalPlayers: { [third]: { deck: 5 } } },
    );
    expect(collectionZone(g, PLAYER_TWO)).toHaveLength(1);
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(collectionZone(g, PLAYER_TWO)).toEqual([]);
  });
});

describe("Coconut source: matches without Coconuts are unchanged", () => {
  function normalizedFor(server: LorcanaServer, viewer: string) {
    const state = server.getState() as unknown as MatchState;
    const roleCtx = { role: "player", playerID: viewer } as const;
    const registry = buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds);
    const view = lorcanaRuntimeConfig.playerView!(state, roleCtx as never);
    const staticResources = (
      server as unknown as { getResolvedStaticResources(): MatchStaticResources }
    ).getResolvedStaticResources();
    return normalizeNetworkView(
      compactCoreNetworkView(view as never, registry, staticResources),
      { stateID: state.ctx._stateID, matchID: state.ctx.matchID, protocolVersion: 1 },
      lorcanaRuntimeConfig,
      staticResources,
      roleCtx as never,
      {
        gameID: state.ctx.gameID,
        rulesetHash: state.ctx.rulesetHash,
        playerIds: [...state.ctx.playerIds],
      },
    );
  }

  function commandKeys(record: Record<string, unknown>): string[] {
    return Object.keys(record).filter((key) => key.startsWith("command"));
  }

  it("the normalized network state and the board projection have no Coconut zone", () => {
    const server = createServer();
    const state = server.getState() as unknown as MatchState;
    for (const viewer of [PLAYER_ONE, PLAYER_TWO]) {
      const normalized = normalizedFor(server, viewer);
      expect(commandKeys(normalized.ctx.zones.public.zoneSummaries)).toEqual([]);
      expect(commandKeys(normalized.ctx.zones.private?.zoneCards ?? {})).toEqual([]);
    }
    const projection = buildEngineBoardProjection(
      state as never,
      buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds),
    );
    expect(commandKeys(projection.zones)).toEqual([]);
  });

  it("with Coconuts, every viewer's normalized state shows each Coconut", () => {
    const server = createServer({
      coconut: { cardIds: { [PLAYER_ONE]: `${PLAYER_ONE}-coconut` } },
    });
    for (const viewer of [PLAYER_ONE, PLAYER_TWO]) {
      const normalized = normalizedFor(server, viewer);
      expect(normalized.ctx.zones.private?.zoneCards[`command:${PLAYER_ONE}`]).toEqual([
        `${PLAYER_ONE}-coconut`,
      ]);
    }
  });
});

describe("Coconut source: abilities (rulings Q1, Q15)", () => {
  it("its static ability applies to its player's characters only", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, play: [hero], deck: 5 },
      { play: [hero], deck: 5 },
    );
    const [mine] = g.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [theirs] = g.getCardInstanceIdsInZone("play", PLAYER_TWO);
    expect(strengthOf(g, mine!)).toBe(3);
    expect(strengthOf(g, theirs!)).toBe(2);
  });

  it("its triggered ability fires when its player plays a character", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, hand: [hero], inkwell: 1, deck: 5 },
      { deck: 5 },
    );
    expect(g.asPlayerOne().playCard(hero)).toBeSuccessfulCommand();
    for (const bagEffect of g.asPlayerOne().getBagEffects()) {
      expect(g.asPlayerOne().resolveBag(bagEffect.id)).toBeSuccessfulCommand();
    }
    expect(g.getLore(PLAYER_ONE)).toBe(1);
    expect(g.getLore(PLAYER_TWO)).toBe(0);
  });

  it("its activated ability is used from outside play, once per turn, by its player only", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, hand: [], deck: 5 },
      { coconut: mockCoconut, deck: 5 },
    );
    const mine = coconutOf(g, PLAYER_ONE);
    const theirs = coconutOf(g, PLAYER_TWO);

    const moves = g.asPlayerOne().getAvailableMoves();
    expect(moves.find((move) => move.moveId === "activateAbility")?.selectableCardIds).toEqual([
      mine,
    ]);

    expect(g.asPlayerOne().activateAbility(mine, "COCO DRAW")).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
    expect(commandZone(g, PLAYER_ONE)).toEqual([mine]);

    const again = g.asPlayerOne().activateAbility(mine, "COCO DRAW");
    expect(again.success).toBe(false);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);

    expect(g.asPlayerOne().activateAbility(theirs, "COCO DRAW").success).toBe(false);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
  });

  it("an ability that would exert the Coconut can't be used", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: exertingCoconut, deck: 5 },
      { deck: 5 },
    );
    const result = g.asPlayerOne().activateAbility(coconutOf(g, PLAYER_ONE), "COCO EXERT");
    expect(result.success).toBe(false);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
  });

  it("the bot uses the Coconut's activated ability once and then passes", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, deck: 5 },
      { deck: 5 },
    );
    const mine = coconutOf(g, PLAYER_ONE);
    const candidates = g.asPlayerOne().enumerateAutomatedActions().candidates;
    expect(
      candidates.some(
        (candidate) =>
          candidate.family === "activateAbility" &&
          (candidate as { cardId?: string }).cardId === mine,
      ),
    ).toBe(true);

    let steps = 0;
    while (g.getBoard("authoritative").turnPlayer === PLAYER_ONE && steps < 10) {
      expect(g.asServer().takeAutomatedActionForCurrentActor().finalResult.success).toBe(true);
      steps += 1;
    }
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(commandZone(g, PLAYER_ONE)).toEqual([mine]);
  });
});

describe("Coconut source: never in play, never a target (ruling Q1)", () => {
  it("is shown publicly to every viewer in its player's Coconut zone, not in play", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: mockCoconut, deck: 5 },
      { deck: 5 },
    );
    const mine = coconutOf(g, PLAYER_ONE);
    for (const view of ["authoritative", "playerOne", "playerTwo", "spectator"] as const) {
      const board = g.getBoard(view);
      expect(board.players[PLAYER_ONE]?.command).toEqual([mine]);
      expect(board.players[PLAYER_ONE]?.play).toEqual([]);
      expect(board.players[PLAYER_TWO]?.command).toBeUndefined();
      expect(board.cards[mine]).toMatchObject({ zone: "command", definitionId: mockCoconut.id });
    }
  });

  it("can't be chosen by an opponent's effect", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [banishChosen], deck: 5 },
      { coconut: mockCoconut, play: [hero], deck: 5 },
    );
    const theirs = coconutOf(g, PLAYER_TWO);
    expect(g.asPlayerOne().playCard(banishChosen, { targets: [theirs] }).success).toBe(false);
    expect(commandZone(g, PLAYER_TWO)).toEqual([theirs]);
    // The same effect can choose their character in play.
    const [character] = g.getCardInstanceIdsInZone("play", PLAYER_TWO);
    expect(
      g.asPlayerOne().playCard(banishChosen, { targets: [character!] }),
    ).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("play", PLAYER_TWO)).toEqual([]);
    expect(commandZone(g, PLAYER_TWO)).toEqual([theirs]);
  });

  it("is not a character in play for an effect on all characters", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [banishAll], coconut: mockCoconut, play: [hero], deck: 5 },
      { coconut: mockCoconut, play: [hero], deck: 5 },
    );
    const mine = coconutOf(g, PLAYER_ONE);
    const theirs = coconutOf(g, PLAYER_TWO);
    expect(g.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("play", PLAYER_ONE)).toEqual([]);
    expect(g.getCardInstanceIdsInZone("play", PLAYER_TWO)).toEqual([]);
    expect(commandZone(g, PLAYER_ONE)).toEqual([mine]);
    expect(commandZone(g, PLAYER_TWO)).toEqual([theirs]);
  });
});

describe("Coconut source: its player leaves the game (ruling Q2, CR 9.2.3)", () => {
  it("its abilities stop when its player concedes in a 3-player game", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [hero], deck: 5 },
      { coconut: weakeningCoconut, deck: 5 },
      { additionalPlayers: { [third]: { play: [hero], deck: 5 } } },
    );
    const [mine] = g.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [thirds] = g.getCardInstanceIdsInZone("play", third);
    expect(strengthOf(g, mine!)).toBe(1);
    expect(strengthOf(g, thirds!)).toBe(1);

    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").removedPlayers).toEqual([PLAYER_TWO]);
    expect(commandZone(g, PLAYER_TWO)).toEqual([]);
    expect(g.getBoard("authoritative").players[PLAYER_TWO]?.command).toBeUndefined();
    expect(strengthOf(g, mine!)).toBe(2);
    expect(strengthOf(g, thirds!)).toBe(2);
  });
});

describe("Coconut source: more ability kinds and effects (157 needs data only)", () => {
  const timedCoconut = createMockCharacter({
    id: "mock-coconut-timed",
    name: "Timed Coconut",
    cost: 0,
    abilities: [
      {
        id: "mock-coconut-start",
        name: "COCO DAWN",
        text: "COCO DAWN At the start of your turn, gain 1 lore.",
        type: "triggered",
        trigger: { event: "start-turn", on: "CONTROLLER", timing: "at" },
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
      {
        id: "mock-coconut-end",
        name: "COCO DUSK",
        text: "COCO DUSK At the end of your turn, gain 2 lore.",
        type: "triggered",
        trigger: { event: "end-turn", on: "CONTROLLER", timing: "at" },
        effect: { type: "gain-lore", amount: 2, target: "CONTROLLER" },
      },
    ],
  });
  const inkCoconut = createMockCharacter({
    id: "mock-coconut-ink",
    name: "Ink Coconut",
    cost: 0,
    abilities: [
      {
        id: "mock-coconut-ink-static",
        name: "COCO INK",
        text: "COCO INK You may put an additional card into your inkwell each turn.",
        type: "static",
        effect: { type: "additional-inkwell", amount: 1 },
      } as never,
    ],
  });
  const plainCoconut = createMockCharacter({ id: "mock-coconut-plain", name: "Plain", cost: 0 });

  function resolveBag(g: LorcanaMultiplayerTestEngine) {
    for (let index = 0; index < 5; index += 1) {
      const [bagEffect] = g.asServer().getBagEffects();
      if (!bagEffect) return;
      const client = g.asLorcanaPlayer(bagEffect.controllerId);
      expect(client.resolveBag(bagEffect.id)).toBeSuccessfulCommand();
    }
  }

  it("its end-of-turn and start-of-turn triggered abilities fire", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: timedCoconut, deck: 5 },
      { coconut: timedCoconut, deck: 5 },
    );
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    resolveBag(g);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.getLore(PLAYER_ONE)).toBe(2);
    expect(g.getLore(PLAYER_TWO)).toBe(1);
  });

  it("its additional-inkwell static lets its player ink twice a turn", () => {
    const withCoconut = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: inkCoconut, hand: [hero, hero], deck: 5 },
      { deck: 5 },
    );
    const [first, second] = withCoconut.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(withCoconut.asPlayerOne().ink(first!)).toBeSuccessfulCommand();
    expect(withCoconut.asPlayerOne().ink(second!)).toBeSuccessfulCommand();
    expect(withCoconut.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(2);

    const without = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [hero, hero], deck: 5 },
      { coconut: inkCoconut, deck: 5 },
    );
    const [a, b] = without.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(without.asPlayerOne().ink(a!)).toBeSuccessfulCommand();
    expect(without.asPlayerOne().ink(b!).success).toBe(false);
  });

  it("is not counted as a character in play", () => {
    const pump = createMockAction({
      id: "coconut-pump",
      name: "Pump",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "modify-stat",
            stat: "strength",
            duration: "this-turn",
            modifier: { type: "characters-in-play", controller: "you" },
            target: {
              selector: "chosen",
              count: 1,
              owner: "any",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        } as never,
      ],
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { coconut: plainCoconut, hand: [pump], play: [hero], deck: 5 },
      { deck: 5 },
    );
    const [mine] = g.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(pump, { targets: [mine!] })).toBeSuccessfulCommand();
    expect(strengthOf(g, mine!)).toBe(3);
  });

  it("can't be returned to hand or shuffled into a deck", () => {
    const bounce = createMockAction({
      id: "coconut-bounce",
      name: "Bounce",
      cost: 0,
      abilities: [
        { type: "action", effect: { type: "return-to-hand", target: "CHOSEN_CHARACTER" } },
      ],
    });
    const shuffle = createMockAction({
      id: "coconut-shuffle",
      name: "Shuffle",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "shuffle-into-deck",
            intoDeck: "owner",
            target: { selector: "chosen", count: 1, owner: "any", cardTypes: ["character"] },
          },
        } as never,
      ],
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [bounce, shuffle], deck: 5 },
      { coconut: plainCoconut, deck: 5 },
    );
    const theirs = coconutOf(g, PLAYER_TWO);
    expect(g.asPlayerOne().playCard(bounce, { targets: [theirs] }).success).toBe(false);
    expect(g.asPlayerOne().playCard(shuffle, { targets: [theirs] }).success).toBe(false);
    expect(commandZone(g, PLAYER_TWO)).toEqual([theirs]);
    expect(g.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toEqual([]);
  });
});
