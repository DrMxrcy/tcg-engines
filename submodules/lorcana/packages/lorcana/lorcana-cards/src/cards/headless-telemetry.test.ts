import { describe, expect, it } from "bun:test";
import {
  LorcanaServer,
  computeAutomatedActionStateFingerprint,
  createGameTelemetryCollector,
  createLorcanaMatchTemplate,
  type FastRolloutPolicy,
  type HeadlessGameTelemetry,
  type LorcanaMatchState,
} from "@tcg/lorcana-engine";
import { PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { allCards } from "./catalog-data";
import { getLorcanaCardCatalogSync } from "./sync";

/**
 * Per-game telemetry with real cards: the collector's counts equal a slow
 * reference that walks the zones of every state, its invariants hold, and
 * collecting does not change the game. Seeded two-ink decks, bot-vs-bot.
 */

const INKS = ["amber", "amethyst", "emerald", "ruby", "sapphire", "steel"] as const;
const POOL = allCards.filter(
  (card) => card.name != null && !("missingImplementation" in card && card.missingImplementation),
);

function createRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** 15 distinct cards x 4 from two inks. */
function buildDeck(random: () => number): string[] {
  const first = INKS[Math.floor(random() * INKS.length)]!;
  let second: string = first;
  while (second === first) {
    second = INKS[Math.floor(random() * INKS.length)]!;
  }
  const byName = new Map<string, string>();
  for (const card of POOL) {
    const inks: readonly string[] = card.inkType ?? [];
    if (inks.length > 0 && inks.every((ink) => ink === first || ink === second)) {
      const key = `${card.name} - ${"version" in card ? (card.version ?? "") : ""}`;
      if (!byName.has(key)) {
        byName.set(key, card.id);
      }
    }
  }
  const ids = [...byName.values()];
  const deck: string[] = [];
  while (deck.length < 60 && ids.length > 0) {
    const [id] = ids.splice(Math.floor(random() * ids.length), 1);
    deck.push(id!, id!, id!, id!);
  }
  return deck;
}

function createTemplate(deckSeed: number) {
  const random = createRandom(Math.imul(deckSeed + 1, 2654435761));
  return createLorcanaMatchTemplate({
    cardCatalog: getLorcanaCardCatalogSync(),
    decks: [PLAYER_ONE, PLAYER_TWO].map((playerId) => ({ playerId, cards: buildDeck(random) })),
  });
}

type CommandRecord = { move: string; input: unknown; state: LorcanaMatchState };

/** Records the state after every successful command, independently of onGameEvents. */
function recordCommands(server: LorcanaServer): CommandRecord[] {
  const records: CommandRecord[] = [];
  const runtime = server.getRuntime();
  const processCommand = runtime.processCommand.bind(runtime);
  runtime.processCommand = (command, ...rest) => {
    const result = processCommand(command, ...rest);
    if (result.success) {
      records.push({
        move: command.move,
        input: command.input,
        state: runtime.getState() as LorcanaMatchState,
      });
    }
    return result;
  };
  return records;
}

/**
 * Slow reference: walks the hand, inkwell and play zones of every recorded
 * state. A copy that left a hand counts as inked if it is now in that
 * player's inkwell, and as played if it is now in play or the command was the
 * playCard of that very card.
 */
function referenceTelemetry(
  initial: LorcanaMatchState,
  records: readonly CommandRecord[],
  definitionOf: (instanceId: string) => string,
  isInkable: (instanceId: string) => boolean,
) {
  const playerIds = initial.ctx.playerIds as string[];
  const zone = (state: LorcanaMatchState, id: string) =>
    state.ctx.zones.private.zoneCards[id] ?? [];
  const per = new Map(
    playerIds.map((playerId) => [
      playerId,
      {
        seen: new Set<string>(zone(initial, `hand:${playerId}`)),
        played: new Set<string>(),
        inked: new Set<string>(),
        ownTurns: 0,
        ended: 0,
        stalls: 0,
        inkedThisTurn: false,
        turn4Lore: undefined as number | undefined,
        lorePerOwnTurn: [] as number[],
        inkPerOwnTurn: [] as number[],
        loreGoalTurn: null as number | null,
      },
    ]),
  );
  const ownerOf = (state: LorcanaMatchState) =>
    state.ctx.status.gameSegment === "mainGame" ? state.ctx.status.turnOwnerId : undefined;
  const loreOf = (state: LorcanaMatchState, playerId: string) =>
    (state.G.lore as Record<string, number> | undefined)?.[playerId] ?? 0;
  const goalOf = (state: LorcanaMatchState, playerId: string) =>
    (state.G.loreToWin as Record<string, number> | undefined)?.[playerId] ??
    state.G.matchRules?.loreToWin ??
    20;
  /** Every player's lore after each ended game turn. */
  const turnEnds: { turn: number; lore: Record<string, number> }[] = [];
  let previous = initial;
  let owner = ownerOf(initial);
  let turn = initial.ctx.status.turn ?? 0;
  if (owner) per.get(owner)!.ownTurns += 1;
  for (const record of records) {
    const next = record.state;
    for (const playerId of playerIds) {
      const entry = per.get(playerId)!;
      const before = zone(previous, `hand:${playerId}`);
      const after = zone(next, `hand:${playerId}`);
      for (const cardId of after) entry.seen.add(cardId);
      for (const cardId of before) {
        if (after.includes(cardId)) continue;
        if (zone(next, `inkwell:${playerId}`).includes(cardId)) {
          entry.inked.add(cardId);
          entry.inkedThisTurn = true;
        } else if (
          playerIds.some((p) => zone(next, `play:${p}`).includes(cardId)) ||
          (record.move === "playCard" &&
            (record.input as { args?: { cardId?: string } })?.args?.cardId === cardId)
        ) {
          entry.played.add(cardId);
        }
      }
    }
    for (const playerId of playerIds) {
      const entry = per.get(playerId)!;
      if (entry.loreGoalTurn === null && loreOf(next, playerId) >= goalOf(next, playerId)) {
        entry.loreGoalTurn = next.ctx.status.turn ?? 0;
      }
    }
    const nextOwner = ownerOf(next);
    const nextTurn = next.ctx.status.turn ?? 0;
    if (nextOwner !== owner || nextTurn !== turn) {
      if (owner) {
        const ended = per.get(owner)!;
        ended.ended += 1;
        if (ended.ended === 4) ended.turn4Lore = loreOf(next, owner);
        ended.lorePerOwnTurn.push(loreOf(next, owner));
        ended.inkPerOwnTurn.push(zone(next, `inkwell:${owner}`).length);
        turnEnds.push({
          turn,
          lore: Object.fromEntries(playerIds.map((p) => [p, loreOf(next, p)])),
        });
        if (!ended.inkedThisTurn && zone(next, `hand:${owner}`).some(isInkable)) ended.stalls += 1;
      }
      if (nextOwner) {
        per.get(nextOwner)!.ownTurns += 1;
        per.get(nextOwner)!.inkedThisTurn = false;
      }
      owner = nextOwner;
      turn = nextTurn;
    }
    previous = next;
  }
  const players: Record<string, unknown> = {};
  for (const [playerId, entry] of per) {
    const cards: Record<
      string,
      { seen: number; played: number; inked: number; deadInHand: number }
    > = {};
    const card = (cardId: string) =>
      (cards[definitionOf(cardId)] ??= { seen: 0, played: 0, inked: 0, deadInHand: 0 });
    for (const cardId of entry.seen) card(cardId).seen += 1;
    for (const cardId of entry.played) card(cardId).played += 1;
    for (const cardId of entry.inked) card(cardId).inked += 1;
    for (const cardId of zone(previous, `hand:${playerId}`)) {
      if (!entry.played.has(cardId) && !entry.inked.has(cardId)) card(cardId).deadInHand += 1;
    }
    players[playerId] = {
      ...(entry.turn4Lore !== undefined ? { turn4Lore: entry.turn4Lore } : {}),
      finalLore: (previous.G.lore as Record<string, number> | undefined)?.[playerId] ?? 0,
      inkStallTurns: entry.stalls,
      ownTurns: entry.ownTurns,
      lorePerOwnTurn: entry.lorePerOwnTurn,
      inkPerOwnTurn: entry.inkPerOwnTurn,
      loreGoalTurn: entry.loreGoalTurn,
      cards,
    };
  }
  return { players, turnEnds, final: previous };
}

/**
 * Reference decided turn: the last ended turn (or the final state, for the turn
 * the game ended in) where a non-winner had at least the winner's lore.
 */
function referenceDecidedTurn(
  winner: string | undefined,
  turnEnds: readonly { turn: number; lore: Record<string, number> }[],
  final: LorcanaMatchState,
): number | null {
  if (!winner) return null;
  const finalTurn = final.ctx.status.turn ?? 0;
  const all =
    turnEnds.at(-1)?.turn === finalTurn
      ? turnEnds
      : [...turnEnds, { turn: finalTurn, lore: { ...(final.G.lore as Record<string, number>) } }];
  let decided: number | null = null;
  for (const { turn, lore } of all) {
    const winnerLore = lore[winner] ?? 0;
    if (Object.entries(lore).some(([p, value]) => p !== winner && value >= winnerLore)) {
      decided = turn;
    }
  }
  return decided;
}

/** State fingerprint without the match/game ids and the ruleset hash (creation time). */
function fingerprint(server: LorcanaServer): string {
  const state = server.getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, matchID: "", gameID: "", rulesetHash: "" },
  } as typeof state);
}

const SEEDS = Array.from({ length: 3 }, (_, index) => index);
let bagResolutions = 0;

/** Random picks, except that player one never puts a card into the inkwell. */
const NEVER_INK_FOR_PLAYER_ONE: FastRolloutPolicy = {
  kind: "custom",
  choose: ({ actorId, candidates, random }) => {
    const allowed =
      actorId === PLAYER_ONE
        ? candidates.filter((candidate) => candidate.family !== "putCardIntoInkwell")
        : candidates;
    return allowed.length === 0 ? "pass" : allowed[Math.floor(random() * allowed.length)];
  },
};

/** Plays one observed game and checks the summary against the reference and its invariants. */
function playObservedGame(
  template: ReturnType<typeof createTemplate>,
  seed: number,
  options: { policy?: FastRolloutPolicy; untilTurn?: number } = {},
) {
  const catalog = template.cardCatalog;
  const definitionOf = (instanceId: string) =>
    template.staticResources.instances.get(instanceId)!.definitionId;
  const isInkable = (instanceId: string) =>
    (catalog.get(definitionOf(instanceId)) as { inkable?: boolean } | undefined)?.inkable === true;
  const deckCounts = new Map<string, Map<string, number>>();
  for (const [playerId, instanceIds] of Object.entries(template.cardsMaps.owners)) {
    const counts = new Map<string, number>();
    for (const instanceId of instanceIds) {
      counts.set(definitionOf(instanceId), (counts.get(definitionOf(instanceId)) ?? 0) + 1);
    }
    deckCounts.set(playerId, counts);
  }

  const server = template.createServer({ seed: `telemetry-real-${seed}` });
  const initial = server.getState() as LorcanaMatchState;
  const records = recordCommands(server);
  const collector = createGameTelemetryCollector();
  collector.attach(server);
  let observedCommands = 0;
  server.onGameEvents(() => {
    observedCommands += 1;
  });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE).success).toBe(true);
  const rollout = server.fastRollout({ seed, ...options });
  // The hook sees every command the runtime processed, automatic bag resolution included.
  expect(observedCommands).toBe(records.length);
  bagResolutions += records.filter((record) => record.move === "resolveBag").length;

  const telemetry = collector.summarize(rollout.stopReason);
  const reference = referenceTelemetry(initial, records, definitionOf, isInkable);
  expect(telemetry.players).toEqual(reference.players as HeadlessGameTelemetry["players"]);
  expect(telemetry.decidedTurn).toBe(
    referenceDecidedTurn(telemetry.winner, reference.turnEnds, reference.final),
  );
  expect(telemetry.winner).toBe(rollout.winner);
  expect(telemetry.totalTurns).toBe(rollout.endTurn);
  for (const [playerId, player] of Object.entries(telemetry.players)) {
    expect(player.finalLore).toBe(rollout.lore[playerId]!);
    expect(player.inkStallTurns).toBeLessThanOrEqual(player.ownTurns);
    for (const [definitionId, card] of Object.entries(player.cards)) {
      expect(card.seen).toBeGreaterThan(0);
      expect(card.seen).toBeLessThanOrEqual(deckCounts.get(playerId)!.get(definitionId) ?? 0);
      // Categories can overlap for a copy that came back to hand; each is at most seen.
      expect(card.played).toBeLessThanOrEqual(card.seen);
      expect(card.inked).toBeLessThanOrEqual(card.seen);
      expect(card.deadInHand).toBeLessThanOrEqual(card.seen);
    }
  }
  return { server, rollout, telemetry };
}

describe("game telemetry with real cards", () => {
  for (const seed of SEEDS) {
    it(`equals the zone-walking reference and does not change the game (seed ${seed})`, () => {
      const template = createTemplate(seed);
      const { server, rollout } = playObservedGame(template, seed);
      expect(["game-ended", "blocked"]).toContain(rollout.stopReason);

      // The same game through runGame without telemetry.
      const plain = template.runGame({ seed: `telemetry-real-${seed}`, rolloutSeed: seed });
      expect(plain.telemetry).toBeUndefined();
      expect(plain.rollout).toEqual(rollout);
      expect(fingerprint(plain.server)).toBe(fingerprint(server));
    }, 60_000);
  }

  it("observed automatic bag resolutions in those games", () => {
    expect(bagResolutions).toBeGreaterThan(0);
  });

  it("counts ink stalls when a player never inks", () => {
    const { telemetry } = playObservedGame(createTemplate(1), 1, {
      policy: NEVER_INK_FOR_PLAYER_ONE,
      untilTurn: 8,
    });
    const first = telemetry.players[PLAYER_ONE]!;
    expect(Object.values(first.cards).reduce((sum, card) => sum + card.inked, 0)).toBe(0);
    expect(first.inkStallTurns).toBeGreaterThan(0);
    expect(telemetry.players[PLAYER_TWO]!.inkStallTurns).toBe(0);
  }, 60_000);
});
