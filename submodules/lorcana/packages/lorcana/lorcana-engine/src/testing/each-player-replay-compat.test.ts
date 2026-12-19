// BUG-112: replay compatibility of each-player effects across the BUG-95/BUG-100 change.
// The app rebuilds a game in flight after a restart (and for a practice "retry" or a review
// counterfactual) by restoring its newest checkpoint and re-dispatching the stored moves after
// it on the engine the new build carries. Since BUG-95/BUG-100, each-player effects act active
// player first (CR 6.7.6), so effects that draw randomness per player draw it in a different
// order when the active player is not first in seat order. The moves and resulting zones below
// were recorded on upstream 6de59de1c (before the change); the tests replay them here.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction } from "./index";

const returnRandomEachPlayer = createMockAction({
  id: "replay-compat-geyser",
  name: "replay-compat-geyser",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: { type: "return-random-from-inkwell", target: "EACH_PLAYER", leave: 3 },
    },
  ],
});

const shuffleEachPlayer = createMockAction({
  id: "replay-compat-shuffle",
  name: "replay-compat-shuffle",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "shuffle-into-deck", target: "EACH_PLAYER" } }],
});

type Zones = Record<string, { hand: string[]; inkwell: string[]; deck: string[] }>;

type RecordedMove = { moveId: string; playerId: string; args: Record<string, unknown> };

type RecordedLog = { base: Zones; moves: RecordedMove[]; after: Zones };

const ids = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => `t${String(from + index).padStart(6, "0")}`);

// Recorded on 6de59de1c: player one passes, player two plays both effects, then passes.
const PLAYER_TWO_ACTIVE_LOG: RecordedLog = {
  base: {
    [PLAYER_ONE]: { hand: [], inkwell: ids(9, 14), deck: ids(1, 8) },
    [PLAYER_TWO]: {
      hand: ["t000023", "t000024", "t000022"],
      inkwell: ids(25, 30),
      deck: ids(15, 21),
    },
  },
  moves: [
    { moveId: "playCard", playerId: PLAYER_TWO, args: { cardId: "t000023", cost: "standard" } },
    { moveId: "playCard", playerId: PLAYER_TWO, args: { cardId: "t000024", cost: "standard" } },
    { moveId: "passTurn", playerId: PLAYER_TWO, args: {} },
  ],
  after: {
    [PLAYER_ONE]: {
      hand: ["t000014", "t000010", "t000013", "t000007"],
      inkwell: ["t000009", "t000011", "t000012"],
      deck: ["t000001", "t000004", "t000008", "t000006", "t000002", "t000005", "t000003"],
    },
    [PLAYER_TWO]: {
      hand: ["t000022", "t000028", "t000026", "t000027"],
      inkwell: ["t000025", "t000029", "t000030"],
      deck: ["t000019", "t000015", "t000018", "t000017", "t000021", "t000016", "t000020"],
    },
  },
};

// What the same log replays to on the active-player-first engine (player two acts first).
const PLAYER_TWO_ACTIVE_REPLAY_NOW: Zones = {
  [PLAYER_ONE]: {
    hand: ["t000012", "t000010", "t000011", "t000006"],
    inkwell: ["t000009", "t000013", "t000014"],
    deck: ["t000005", "t000001", "t000004", "t000003", "t000007", "t000002", "t000008"],
  },
  [PLAYER_TWO]: {
    hand: ["t000022", "t000030", "t000026", "t000029"],
    inkwell: ["t000025", "t000027", "t000028"],
    deck: ["t000015", "t000017", "t000018", "t000021", "t000019", "t000016", "t000020"],
  },
};

// Recorded on 6de59de1c: player one (first in seat order) plays both effects, then passes.
const PLAYER_ONE_ACTIVE_LOG: RecordedLog = {
  base: {
    [PLAYER_ONE]: { hand: ["t000009", "t000010"], inkwell: ids(11, 16), deck: ids(1, 8) },
    [PLAYER_TWO]: { hand: [], inkwell: ids(25, 30), deck: ids(17, 24) },
  },
  moves: [
    { moveId: "playCard", playerId: PLAYER_ONE, args: { cardId: "t000009", cost: "standard" } },
    { moveId: "playCard", playerId: PLAYER_ONE, args: { cardId: "t000010", cost: "standard" } },
    { moveId: "passTurn", playerId: PLAYER_ONE, args: {} },
  ],
  after: {
    [PLAYER_ONE]: {
      hand: ["t000016", "t000012", "t000015"],
      inkwell: ["t000011", "t000013", "t000014"],
      deck: [
        "t000001",
        "t000004",
        "t000008",
        "t000006",
        "t000002",
        "t000005",
        "t000003",
        "t000007",
      ],
    },
    [PLAYER_TWO]: {
      hand: ["t000028", "t000026", "t000027", "t000022"],
      inkwell: ["t000025", "t000029", "t000030"],
      deck: ["t000021", "t000024", "t000017", "t000023", "t000020", "t000018", "t000019"],
    },
  },
};

function zonesOf(g: LorcanaMultiplayerTestEngine): Zones {
  const zones: Zones = {};
  for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
    zones[playerId] = {
      hand: g.getCardInstanceIdsInZone("hand", playerId),
      inkwell: g.getCardInstanceIdsInZone("inkwell", playerId),
      deck: g.getCardInstanceIdsInZone("deck", playerId),
    };
  }
  return zones;
}

/** Rebuild the recorded checkpoint, restore it from JSON, and re-dispatch the stored moves. */
function replay(log: RecordedLog, playerTwoActive: boolean) {
  const effects = [returnRandomEachPlayer, shuffleEachPlayer];
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: playerTwoActive ? [] : effects, inkwell: 6, deck: 8 },
    { hand: playerTwoActive ? effects : [], inkwell: 6, deck: 8 },
  );
  if (playerTwoActive) {
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  }
  // Same checkpoint as the recording: same cards, ids, deck order and seed.
  expect(zonesOf(g)).toEqual(log.base);
  g.loadState(JSON.parse(JSON.stringify(g.getAuthoritativeState())));

  const server = g.getServerEngine();
  const results = log.moves.map((move) => server.dispatch(move.moveId, move.playerId, move.args));
  return { results, zones: zonesOf(g) };
}

describe("each-player effects: replay of a log recorded before active-player-first (BUG-112)", () => {
  it("player one active: the pre-change log replays to the recorded hands, inkwells and decks", () => {
    const { results, zones } = replay(PLAYER_ONE_ACTIVE_LOG, false);
    for (const result of results) expect(result.success).toBe(true);
    expect(zones).toEqual(PLAYER_ONE_ACTIVE_LOG.after);
  });

  it("player two active: every stored move still replays, but hands, inkwells and decks silently diverge", () => {
    const { results, zones } = replay(PLAYER_TWO_ACTIVE_LOG, true);
    // No move is refused, so a checkpoint replay cannot detect the change by itself.
    for (const result of results) expect(result.success).toBe(true);
    // Card counts still match the recording...
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      const recorded = PLAYER_TWO_ACTIVE_LOG.after[playerId]!;
      expect(zones[playerId]!.hand).toHaveLength(recorded.hand.length);
      expect(zones[playerId]!.inkwell).toHaveLength(recorded.inkwell.length);
      expect(zones[playerId]!.deck).toHaveLength(recorded.deck.length);
    }
    // ...but random returns and shuffles are now drawn player two first.
    expect(zones).not.toEqual(PLAYER_TWO_ACTIVE_LOG.after);
    expect(zones[PLAYER_ONE]!.hand).not.toEqual(PLAYER_TWO_ACTIVE_LOG.after[PLAYER_ONE]!.hand);
    // The new outcome is itself deterministic (fixed seed): pin it exactly.
    expect(zones).toEqual(PLAYER_TWO_ACTIVE_REPLAY_NOW);
  });
});
