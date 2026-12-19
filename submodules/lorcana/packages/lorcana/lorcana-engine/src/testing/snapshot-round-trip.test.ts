import { describe, expect, it } from "bun:test";
import {
  type LorcanaServer,
  type LorcanaServerAuthoritativeSnapshot,
  computeAutomatedActionStateFingerprint,
  getLorcanaServerAuthoritativeSnapshot,
  loadLorcanaServerAuthoritativeSnapshot,
} from "../index";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "./index";

/**
 * Save/load round trip of an authoritative snapshot while a decision is
 * pending. The app persists games as JSON and restores them with
 * `loadLorcanaServerAuthoritativeSnapshot` on a fresh server, so for every
 * kind of pending decision the restored server must hold the same state
 * (including the `G.staticEffectsVersion` cache key, which the automated
 * action fingerprint hashes) and must reach the same state as the live server
 * after the same next move.
 */

type Game = LorcanaMultiplayerTestEngine;

interface Scenario {
  name: string;
  build: () => Game;
  pending: (game: Game) => void;
}

const CLOCK_KEYS = /^(timestamp|time|now|createdAt|updatedAt|startedAt|lastUpdated)$/;

function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      if (CLOCK_KEYS.test(key)) continue;
      out[key] = normalize((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

function plain(value: unknown): unknown {
  return normalize(JSON.parse(JSON.stringify(value)));
}

function saveAndLoad(game: Game): LorcanaServer {
  const server = game.asServer();
  const snapshot = JSON.parse(
    JSON.stringify(getLorcanaServerAuthoritativeSnapshot(server, game.getCardsMaps())),
  ) as LorcanaServerAuthoritativeSnapshot;
  return loadLorcanaServerAuthoritativeSnapshot(snapshot, server.staticResources.cards);
}

function expectSameState(live: LorcanaServer, loaded: LorcanaServer): void {
  const liveState = live.getState();
  const loadedState = loaded.getState();
  expect(loadedState.G.staticEffectsVersion).toBe(liveState.G.staticEffectsVersion);
  expect(computeAutomatedActionStateFingerprint(loadedState)).toBe(
    computeAutomatedActionStateFingerprint(liveState),
  );
  expect(plain(loadedState)).toEqual(plain(liveState));
}

function candidatesOf(server: LorcanaServer) {
  return server.enumerateAutomatedActionsForCurrentActor().candidates;
}

const MAX_CANDIDATES = 6;
const FOLLOW_UP_STEPS = 4;

function expectRoundTrip(scenario: Scenario): void {
  const game = scenario.build();
  scenario.pending(game);
  const loaded = saveAndLoad(game);
  expectSameState(game.asServer(), loaded);
  expect(loaded.getCurrentActorId()).toBe(game.asServer().getCurrentActorId());
  expect(plain(candidatesOf(loaded))).toEqual(plain(candidatesOf(game.asServer())));
}

function expectSameNextMoves(scenario: Scenario): void {
  const probe = scenario.build();
  scenario.pending(probe);
  // No candidate means the next move is the fallback (pass the turn).
  const count = Math.max(1, Math.min(candidatesOf(probe.asServer()).length, MAX_CANDIDATES));
  for (let index = 0; index < count; index++) {
    const game = scenario.build();
    const live = game.asServer();
    const loaded = saveAndLoad(game);
    const candidate = candidatesOf(live)[index];
    if (candidate) {
      const liveResult = live.executeAutomatedActionCandidateForCurrentActor(candidate);
      const loadedResult = loaded.executeAutomatedActionCandidateForCurrentActor(candidate);
      expect(liveResult.success).toBe(true);
      expect(loadedResult.success).toBe(true);
    } else {
      const liveResult = live.takeAutomatedActionForCurrentActor({});
      const loadedResult = loaded.takeAutomatedActionForCurrentActor({});
      expect(liveResult.fallbackTaken).toBe("passTurn");
      expect(loadedResult.fallbackTaken).toBe("passTurn");
    }
    expectSameState(live, loaded);
    for (let step = 0; step < FOLLOW_UP_STEPS && !live.getWinner(); step++) {
      live.takeAutomatedActionForCurrentActor({});
      loaded.takeAutomatedActionForCurrentActor({});
      expectSameState(live, loaded);
    }
  }
}

const ON_PLAY = { event: "play", on: "SELF", timing: "when" } as const;

const pinger = createMockCharacter({
  id: "round-trip-pinger",
  name: "Pinger",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: { type: "deal-damage", amount: 1, target: "CHOSEN_CHARACTER" },
    },
  ],
});
const victim = createMockCharacter({ id: "round-trip-victim", name: "Victim", cost: 1 });

const chooser = createMockCharacter({
  id: "round-trip-chooser",
  name: "Chooser",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: {
        type: "or",
        options: [
          { type: "exert", target: "SELF" },
          { type: "gain-keyword", keyword: "Rush", duration: "this-turn", target: "SELF" },
        ],
      },
    },
  ],
});

const trader = createMockItem({
  id: "round-trip-trader",
  name: "Trader",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "sequence",
          steps: [
            { type: "draw", amount: 1, target: "CONTROLLER" },
            { type: "discard", amount: 1, chosen: true, from: "hand", target: "CONTROLLER" },
          ],
        },
      },
    },
  ],
});
const topCard = createMockCharacter({ id: "round-trip-top", name: "Top", cost: 1 });
const bottomCard = createMockCharacter({ id: "round-trip-bottom", name: "Bottom", cost: 1 });

const spareItem = createMockItem({ id: "round-trip-spare-item", name: "Spare", cost: 1 });
const opponentCard = createMockCharacter({ id: "round-trip-opponent", name: "Held", cost: 1 });
const discardOrder = createMockAction({
  id: "round-trip-discard-order",
  name: "Discard Order",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "sequence",
        steps: [
          { type: "draw", amount: 1, target: "CONTROLLER" },
          {
            type: "optional",
            chooser: "CONTROLLER",
            effect: {
              type: "banish",
              target: {
                selector: "chosen",
                count: 1,
                owner: "you",
                zones: ["play"],
                cardTypes: ["item"],
              },
            },
          },
          {
            type: "conditional",
            condition: { type: "if-you-do" },
            then: {
              type: "discard",
              amount: 1,
              target: { selector: "chosen", count: 1, excludeSelf: true },
              from: "hand",
              chosen: true,
            },
          },
        ],
      },
    },
  ],
});

const seer = createMockCharacter({
  id: "round-trip-seer",
  name: "Seer",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: {
        type: "scry",
        amount: 3,
        target: "CONTROLLER",
        destinations: [
          { zone: "hand", min: 0, max: 1 },
          { zone: "deck-bottom", remainder: true, ordering: "player-choice" },
        ],
      },
    },
  ],
});
const lookA = createMockItem({ id: "round-trip-look-a", name: "Look A", cost: 1 });
const lookB = createMockItem({ id: "round-trip-look-b", name: "Look B", cost: 1 });
const lookC = createMockItem({ id: "round-trip-look-c", name: "Look C", cost: 1 });

const namer = createMockAction({
  id: "round-trip-namer",
  name: "Namer",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "sequence",
        steps: [{ type: "name-a-card" }, { type: "draw", amount: 1, target: "CONTROLLER" }],
      },
    },
  ],
});

const twin = createMockCharacter({
  id: "round-trip-twin",
  name: "Twin Triggers",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: { type: "draw", amount: 1, target: "CONTROLLER" },
    },
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: { type: "deal-damage", amount: 1, target: "SELF" },
    },
  ],
});

const inspector = createMockCharacter({
  id: "round-trip-inspector",
  name: "Inspector",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: ON_PLAY,
      effect: { type: "reveal-hand", target: "OPPONENT" },
    },
  ],
});

const brawler = createMockCharacter({
  id: "round-trip-brawler",
  name: "Brawler",
  cost: 1,
  strength: 1,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "challenge", on: "SELF", timing: "whenever" },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: { type: "draw", amount: 1, target: "CONTROLLER" },
      },
    },
  ],
});
const defender = createMockCharacter({ id: "round-trip-defender", name: "Defender", cost: 1 });

function pregame(): Game {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: 0, deck: 60 },
    { hand: 0, deck: 60 },
    { skipPreGame: false },
  );
}

function bagCount(game: Game): number {
  return game.asServer().getState().G.triggeredAbilities.bag.items?.length ?? 0;
}

function pendingKind(game: Game): string | undefined {
  return game.asServer().getState().G.pendingEffects?.[0]?.selectionContext?.kind;
}

const scenarios: Scenario[] = [
  {
    name: "choose who goes first",
    build: pregame,
    pending: (game) => expect(game.asServer().getChoosingFirstPlayer()).toBe(PLAYER_ONE),
  },
  {
    name: "mulligan",
    build: () => {
      const game = pregame();
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) =>
      expect(game.asServer().getPendingMulliganPlayers().length).toBeGreaterThan(0),
  },
  {
    name: "target selection (bag)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [pinger], inkwell: 1, deck: 5 },
        { play: [victim], deck: 5 },
      );
      expect(game.asPlayerOne().playCard(pinger)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(bagCount(game)).toBe(1),
  },
  {
    name: "choose one of modes (bag)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [chooser],
        inkwell: 1,
        deck: 5,
      });
      expect(game.asPlayerOne().playCard(chooser)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(bagCount(game)).toBe(1),
  },
  {
    name: "choose one of modes (pending effect)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [chooser],
        inkwell: 1,
        deck: 5,
      });
      expect(game.asPlayerOne().playCard(chooser)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().resolvePendingByCard(chooser, {})).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(pendingKind(game)).toBe("choice-selection"),
  },
  {
    name: "optional may (bag)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [trader],
        inkwell: 1,
        deck: [bottomCard, topCard],
      });
      expect(game.asPlayerOne().playCard(trader)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(bagCount(game)).toBe(1),
  },
  {
    name: "discard choice (own hand)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [trader],
        inkwell: 1,
        deck: [bottomCard, topCard],
      });
      expect(game.asPlayerOne().playCard(trader)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolvePendingByCard(trader, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(pendingKind(game)).toBe("discard-choice"),
  },
  {
    name: "player target selection (action pending effect)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [discardOrder], inkwell: 1, deck: 5, play: [spareItem] },
        { hand: [opponentCard], deck: 5 },
      );
      expect(game.asPlayerOne().playCard(discardOrder)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [spareItem] }),
      ).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(pendingKind(game)).toBe("target-selection"),
  },
  {
    name: "discard choice (opponent decides)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [discardOrder], inkwell: 1, deck: 5, play: [spareItem] },
        { hand: [opponentCard], deck: 5 },
      );
      expect(game.asPlayerOne().playCard(discardOrder)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [spareItem] }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().respondWith(PLAYER_TWO)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => {
      expect(pendingKind(game)).toBe("discard-choice");
      expect(game.asServer().getCurrentActorId()).toBe(PLAYER_TWO);
    },
  },
  {
    name: "scry with ordering (look at top 3)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [seer],
        inkwell: 1,
        deck: [lookC, lookB, lookA],
      });
      expect(game.asPlayerOne().playCard(seer)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().resolvePendingByCard(seer)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(pendingKind(game)).toBe("scry-selection"),
  },
  {
    name: "name a card",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [namer],
        inkwell: 1,
        deck: 5,
      });
      expect(game.asPlayerOne().playCard(namer)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(pendingKind(game)).toBe("name-card-selection"),
  },
  {
    name: "bag ordering (two simultaneous triggers)",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [twin],
        inkwell: 1,
        deck: 5,
      });
      expect(game.asPlayerOne().playCard(twin)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(bagCount(game)).toBe(2),
  },
  {
    name: "open reveal window",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [inspector], inkwell: 1, deck: 5 },
        { hand: [opponentCard], deck: 5 },
      );
      expect(game.asPlayerOne().playCard(inspector)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) =>
      expect(game.asServer().getState().ctx.zones.reveals.active.length).toBeGreaterThan(0),
  },
  {
    name: "trigger during a challenge",
    build: () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [brawler], deck: 5 },
        { play: [{ card: defender, exerted: true }], deck: 5 },
      );
      expect(game.asPlayerOne().challenge(brawler, defender)).toBeSuccessfulCommand();
      return game;
    },
    pending: (game) => expect(bagCount(game)).toBe(1),
  },
];

describe("authoritative snapshot round trip with a pending decision", () => {
  for (const scenario of scenarios) {
    it(`${scenario.name}: the loaded state equals the live state`, () => {
      expectRoundTrip(scenario);
    });
    it(`${scenario.name}: the same next move gives the same state`, () => {
      expectSameNextMoves(scenario);
    });
  }
});

const relic = createMockItem({ id: "round-trip-relic", name: "Relic", cost: 1 });
const breaker = createMockAction({
  id: "round-trip-breaker",
  name: "Breaker",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: {
        type: "banish",
        target: { selector: "chosen", count: 1, zones: ["play"], cardTypes: ["item"] },
      },
    },
  ],
});

describe("G.staticEffectsVersion after a snapshot round trip", () => {
  it("stays equal when a played item, whose meta holds undefined static fields, leaves play", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [relic, breaker],
      inkwell: 2,
      deck: 5,
    });
    expect(game.asPlayerOne().playCard(relic)).toBeSuccessfulCommand();
    const live = game.asServer();
    const loaded = saveAndLoad(game);
    expectSameState(live, loaded);

    const [relicId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [breakerId] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    for (const server of [live, loaded]) {
      expect(
        server.playCard(PLAYER_ONE, breakerId!, { targets: [relicId!] }),
      ).toBeSuccessfulCommand();
      expect(server.getCardZone(relicId!)).toBe("discard");
    }
    expectSameState(live, loaded);
  });
});
