// Per-game telemetry for headless simulations: running counts kept from the
// published game events must equal a slow reference that walks the zones of
// every state, and collecting them must not change the game.
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import type { LorcanaServer } from "../lorcana-server";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "../testing";
import type { LorcanaMatchState } from "../types";
import { computeAutomatedActionStateFingerprint } from "./decision-trace";
import type { FastRolloutPolicy } from "./fast-rollout";
import { createGameTelemetryCollector, type HeadlessGameTelemetry } from "./game-telemetry";
import { createLorcanaMatchTemplate } from "./headless-match";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `telemetry-card-${index}`,
    name: `Telemetry Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);
const DEFINITIONS = Object.fromEntries(ROSTER.map((card) => [card.id, card]));
const CATALOG = createRecordCardCatalog("telemetry-cards", DEFINITIONS);
const DECKS = [PLAYER_ONE, PLAYER_TWO].map((playerId, offset) => ({
  playerId: playerId as PlayerId,
  cards: Array.from(
    { length: 40 },
    (_, index) => ROSTER[(index * 3 + offset * 5) % ROSTER.length]!.id,
  ),
}));
const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
const definitionOf = (instanceId: string) =>
  template.staticResources.instances.get(instanceId)!.definitionId;
const isInkable = (instanceId: string) => DEFINITIONS[definitionOf(instanceId)]!.inkable === true;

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
 * Reference decided turn: walk the ended turns (plus the final state for the
 * turn the game ended in) and keep the last one where a non-winner had at
 * least the winner's lore.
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

function checkInvariants(telemetry: HeadlessGameTelemetry, deckCounts: Map<string, number>[]) {
  for (const [index, playerId] of [PLAYER_ONE, PLAYER_TWO].entries()) {
    const player = telemetry.players[playerId as PlayerId]!;
    expect(player.inkStallTurns).toBeLessThanOrEqual(player.ownTurns);
    expect(player.inkPerOwnTurn).toHaveLength(player.lorePerOwnTurn.length);
    expect(player.lorePerOwnTurn.length).toBeLessThanOrEqual(player.ownTurns);
    expect(player.lorePerOwnTurn.length).toBeGreaterThanOrEqual(player.ownTurns - 1);
    if (player.turn4Lore !== undefined) expect(player.lorePerOwnTurn[3]).toBe(player.turn4Lore);
    if (player.loreGoalTurn !== null)
      expect(player.loreGoalTurn).toBeLessThanOrEqual(telemetry.totalTurns);
    if (player.turn4Lore !== undefined) {
      expect(player.ownTurns).toBeGreaterThanOrEqual(4);
      expect(player.turn4Lore).toBeLessThanOrEqual(player.finalLore);
    }
    for (const [definitionId, card] of Object.entries(player.cards)) {
      expect(card.seen).toBeGreaterThan(0);
      expect(card.seen).toBeLessThanOrEqual(deckCounts[index]!.get(definitionId) ?? 0);
      // Categories can overlap for a copy that came back to hand; each is at most seen.
      expect(card.played).toBeLessThanOrEqual(card.seen);
      expect(card.inked).toBeLessThanOrEqual(card.seen);
      expect(card.deadInHand).toBeLessThanOrEqual(card.seen);
    }
  }
}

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
const POLICIES: FastRolloutPolicy[] = [
  { kind: "random" },
  { kind: "first" },
  NEVER_INK_FOR_PLAYER_ONE,
];

const deckCounts = DECKS.map((deck) => {
  const counts = new Map<string, number>();
  for (const cardId of deck.cards) counts.set(cardId, (counts.get(cardId) ?? 0) + 1);
  return counts;
});

describe("game telemetry", () => {
  for (let seed = 0; seed < 6; seed++) {
    it(
      `equals the zone-walking reference (seed ${seed})`,
      () => {
        const server = template.createServer({ seed: `telemetry-${seed}` });
        const initial = server.getState() as LorcanaMatchState;
        const records = recordCommands(server);
        const collector = createGameTelemetryCollector();
        collector.attach(server);
        expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
        const rollout = server.fastRollout({ seed, policy: POLICIES[seed % POLICIES.length] });
        expect(rollout.stopReason).toBe("game-ended");

        const telemetry = collector.summarize(rollout.stopReason);
        const reference = referenceTelemetry(initial, records, definitionOf, isInkable);
        expect(telemetry.players).toEqual(reference.players as HeadlessGameTelemetry["players"]);
        expect(telemetry.decidedTurn).toBe(
          referenceDecidedTurn(telemetry.winner, reference.turnEnds, reference.final),
        );
        // Every card that went from play to a discard is one banish record, of its owner.
        const banished: string[] = [];
        let before = initial;
        for (const record of records) {
          for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
            const discard = record.state.ctx.zones.private.zoneCards[`discard:${playerId}`] ?? [];
            const play = before.ctx.zones.private.zoneCards[`play:${playerId}`] ?? [];
            for (const cardId of play) {
              if (discard.includes(cardId)) banished.push(`${playerId}:${definitionOf(cardId)}`);
            }
          }
          before = record.state;
        }
        const recorded = telemetry.removals
          .filter((removal) => removal.kind !== "discard")
          .map((removal) => `${removal.targetOwner}:${removal.targetDefinitionId}`);
        expect(recorded.toSorted()).toEqual(banished.toSorted());
        for (const removal of telemetry.removals) {
          expect(removal.turn).toBeLessThanOrEqual(telemetry.totalTurns);
          if (removal.kind === "challenge")
            expect(removal.actorOwner).not.toBe(removal.targetOwner);
        }
        expect(telemetry.winner).toBe(rollout.winner);
        expect(telemetry.totalTurns).toBe(rollout.endTurn);
        expect(telemetry.endReason).toBe("game-ended");
        for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
          expect(telemetry.players[playerId as PlayerId]!.finalLore).toBe(rollout.lore[playerId]!);
        }
        checkInvariants(telemetry, deckCounts);
        // Something happened in this game: opening hands, plays and ink.
        const totals = Object.values(telemetry.players)
          .flatMap((player) => Object.values(player.cards))
          .reduce(
            (sum, card) => ({
              seen: sum.seen + card.seen,
              played: sum.played + card.played,
              inked: sum.inked + card.inked,
            }),
            { seen: 0, played: 0, inked: 0 },
          );
        expect(totals.seen).toBeGreaterThanOrEqual(7);
        expect(totals.played).toBeGreaterThan(0);
        expect(totals.inked).toBeGreaterThan(0);
      },
      { timeout: 30_000 },
    );
  }

  it(
    "reads turn4Lore at the end of each player's own 4th turn",
    () => {
      const server = template.createServer({ seed: "telemetry-turn4" });
      const collector = createGameTelemetryCollector();
      collector.attach(server);
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
      server.fastRollout({ seed: "mulligans", untilTurn: 0 });
      const ownTurnsEnded = new Map<string, number>();
      const expected = new Map<string, number>();
      for (let turn = 1; turn <= 10 && !server.hasGameEnded(); turn++) {
        const owner = server.getState().ctx.status.turnOwnerId!;
        const result = server.fastRollout({
          seed: `turn-${turn}`,
          untilTurn: server.getTurnNumber(),
        });
        if (result.stopReason !== "max-turns") break;
        ownTurnsEnded.set(owner, (ownTurnsEnded.get(owner) ?? 0) + 1);
        if (ownTurnsEnded.get(owner) === 4) {
          expected.set(owner, (server.getState().G.lore as Record<string, number>)[owner] ?? 0);
        }
      }
      expect(expected.size).toBe(2);
      const telemetry = collector.summarize("max-turns");
      for (const [playerId, lore] of expected) {
        expect(telemetry.players[playerId as PlayerId]!.turn4Lore).toBe(lore);
      }
    },
    { timeout: 30_000 },
  );

  it(
    "does not change the game",
    () => {
      for (let seed = 0; seed < 2; seed++) {
        const plain = template.runGame({ seed: `unchanged-${seed}`, policy: { kind: "random" } });
        const observed = template.runGame({
          seed: `unchanged-${seed}`,
          policy: { kind: "random" },
          telemetry: true,
        });
        expect(plain.telemetry).toBeUndefined();
        expect(observed.rollout).toEqual(plain.rollout);
        expect(fingerprint(observed.server)).toBe(fingerprint(plain.server));
        expect(observed.telemetry.endReason).toBe(plain.rollout.stopReason);
        checkInvariants(observed.telemetry, deckCounts);
      }
    },
    { timeout: 30_000 },
  );

  it(
    "runGame stops at the rollout limits and summarizes the partial game",
    () => {
      const { rollout, telemetry } = template.runGame({
        seed: "partial",
        untilTurn: 6,
        telemetry: true,
      });
      expect(rollout.stopReason).toBe("max-turns");
      expect(telemetry.endReason).toBe("max-turns");
      expect(telemetry.totalTurns).toBe(7);
      expect(telemetry.winner).toBeUndefined();
      const first = telemetry.players[PLAYER_ONE as PlayerId]!;
      const second = telemetry.players[PLAYER_TWO as PlayerId]!;
      expect(first.ownTurns).toBe(4);
      expect(second.ownTurns).toBe(3);
      expect(first.turn4Lore).toBeUndefined();
      checkInvariants(telemetry, deckCounts);
    },
    { timeout: 30_000 },
  );

  it(
    "can attach to any server after setup",
    () => {
      const server = template.createServer({ seed: "late-attach" });
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
      const collector = createGameTelemetryCollector();
      const detach = collector.attach(server);
      expect(() => collector.attach(server)).toThrow();
      // The opening hands are in hand already: seen from the moment of attaching.
      const seen = Object.values(
        collector.summarize("no-actor").players[PLAYER_ONE as PlayerId]!.cards,
      ).reduce((sum, card) => sum + card.seen, 0);
      expect(seen).toBe(7);
      server.fastRollout({ seed: 3, untilTurn: 1 });
      const attached = collector.summarize("max-turns").players[PLAYER_ONE as PlayerId]!;
      expect(attached.ownTurns).toBe(1);
      detach();
      server.fastRollout({ seed: 4, untilTurn: 6 });
      // Detached: the running counts stop.
      expect(collector.summarize("max-turns").players[PLAYER_ONE as PlayerId]!.ownTurns).toBe(1);
    },
    { timeout: 30_000 },
  );

  it(
    "counts the turns a player ended without inking while holding inkable cards",
    () => {
      const { rollout, telemetry } = template.runGame({
        seed: "stalls",
        policy: NEVER_INK_FOR_PLAYER_ONE,
        untilTurn: 12,
        telemetry: true,
      });
      const first = telemetry.players[PLAYER_ONE as PlayerId]!;
      const second = telemetry.players[PLAYER_TWO as PlayerId]!;
      expect(Object.values(first.cards).reduce((sum, card) => sum + card.inked, 0)).toBe(0);
      // Every ended own turn of player one (the odd turns before the last one): a
      // hand that never inks always holds an inkable card here.
      expect(first.inkStallTurns).toBe(Math.floor(rollout.endTurn / 2));
      expect(first.inkStallTurns).toBeGreaterThanOrEqual(4);
      expect(first.turn4Lore).toBeDefined();
      expect(second.inkStallTurns).toBe(0);
    },
    { timeout: 30_000 },
  );

  it(
    "keeps the game going when a listener throws",
    () => {
      const plain = template.createServer({ seed: "throwing-listener" });
      const observed = template.createServer({ seed: "throwing-listener" });
      let calls = 0;
      observed.onGameEvents(() => {
        throw new Error("listener failure");
      });
      observed.onGameEvents(() => {
        calls += 1;
      });
      for (const server of [plain, observed]) {
        expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
        server.fastRollout({ seed: 5, untilTurn: 4 });
      }
      expect(calls).toBeGreaterThan(0);
      expect(fingerprint(observed)).toBe(fingerprint(plain));
    },
    { timeout: 30_000 },
  );

  it("counts a shift banished at once by inherited damage as played", () => {
    const shiftBase = createMockCharacter({
      id: "telemetry-shift-base",
      name: "Telemetry Shift Base",
      cost: 2,
      willpower: 5,
    });
    const fragileShifter = createMockCharacter({
      id: "telemetry-fragile-shifter",
      name: "Telemetry Shift Base",
      version: "Fragile",
      cost: 5,
      willpower: 2,
      abilities: [
        {
          id: "telemetry-fragile-shifter-shift",
          keyword: "Shift",
          type: "keyword",
          shiftTarget: "Telemetry Shift Base",
          cost: { ink: 1 },
          text: "Shift 1",
        },
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [fragileShifter],
      play: [{ card: shiftBase, damage: 3 }],
      inkwell: 1,
      deck: 2,
    });
    const collector = createGameTelemetryCollector();
    collector.attach(engine.getServerEngine());
    const shiftTarget = engine.findCardInstanceId(shiftBase, "play", PLAYER_ONE);
    expect(
      engine.asPlayerOne().playCard(fragileShifter, { cost: { cost: "shift", shiftTarget } }),
    ).toBeSuccessfulCommand();
    // 3 inherited damage >= 2 willpower: banished at once, with no play event.
    expect(engine.asPlayerOne().getCardZone(fragileShifter)).toBe("discard");
    expect(
      collector.summarize("no-actor").players[PLAYER_ONE as PlayerId]!.cards[fragileShifter.id],
    ).toEqual({ seen: 1, played: 1, inked: 0, deadInHand: 0 });
  });

  it("counts a free play from hand by an effect as played", () => {
    const freePlayCheap = createMockCharacter({
      id: "telemetry-free-play-cheap",
      name: "Telemetry Cheap",
      cost: 2,
      strength: 1,
      willpower: 2,
      lore: 1,
    });
    const quester = createMockCharacter({
      id: "telemetry-draw-then-play",
      name: "Telemetry Draw Then Play",
      cost: 3,
      strength: 2,
      willpower: 3,
      lore: 1,
      abilities: [
        {
          id: "telemetry-draw-then-play-1",
          name: "Draw Then Play",
          text: "Whenever this character quests, draw a card. Then you may play a character with cost 2 or less for free.",
          type: "triggered",
          trigger: { event: "quest", on: "SELF", timing: "whenever" },
          effect: {
            type: "sequence",
            steps: [
              { type: "draw", amount: 1, target: "CONTROLLER" },
              {
                type: "optional",
                chooser: "CONTROLLER",
                effect: {
                  type: "play-card",
                  from: "hand",
                  cardType: "character",
                  cost: "free",
                  costRestriction: { comparison: "less-or-equal", value: 2 },
                },
              },
            ],
          },
        },
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [quester], hand: [], inkwell: 5, deck: [freePlayCheap], lore: 0 },
      { deck: 10, lore: 0 },
    );
    const collector = createGameTelemetryCollector();
    collector.attach(engine.getServerEngine());
    expect(engine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(
      engine.asPlayerOne().resolvePendingByCard(engine.asPlayerOne().getBagEffects()[0]!.sourceId, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getCardZone(freePlayCheap)).toBe("play");
    expect(
      collector.summarize("no-actor").players[PLAYER_ONE as PlayerId]!.cards[freePlayCheap.id],
    ).toEqual({ seen: 1, played: 1, inked: 0, deadInHand: 0 });
  });
  it(
    "records lore and ink after each ended own turn, matching the state then",
    () => {
      const server = template.createServer({ seed: "per-turn" });
      const collector = createGameTelemetryCollector();
      collector.attach(server);
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
      server.fastRollout({ seed: "mulligans", untilTurn: 0 });
      const expected = new Map<string, { lore: number[]; ink: number[] }>();
      for (let turn = 1; turn <= 8 && !server.hasGameEnded(); turn++) {
        const owner = server.getState().ctx.status.turnOwnerId!;
        const result = server.fastRollout({
          seed: `turn-${turn}`,
          untilTurn: server.getTurnNumber(),
        });
        if (result.stopReason !== "max-turns") break;
        const state = server.getState() as LorcanaMatchState;
        const entry = expected.get(owner) ?? { lore: [], ink: [] };
        entry.lore.push((state.G.lore as Record<string, number>)[owner] ?? 0);
        entry.ink.push((state.ctx.zones.private.zoneCards[`inkwell:${owner}`] ?? []).length);
        expected.set(owner, entry);
      }
      expect(expected.size).toBe(2);
      const telemetry = collector.summarize("max-turns");
      for (const [playerId, { lore, ink }] of expected) {
        const player = telemetry.players[playerId as PlayerId]!;
        expect(player.lorePerOwnTurn).toEqual(lore);
        expect(player.inkPerOwnTurn).toEqual(ink);
        expect(player.lorePerOwnTurn.at(-1)).toBe(lore.at(-1));
        expect(player.inkPerOwnTurn.some((count) => count > 0)).toBe(true);
      }
    },
    { timeout: 30_000 },
  );

  it(
    "gives the same summary for the same seed",
    () => {
      const run = () =>
        template.runGame({ seed: "same-seed", policy: { kind: "random" }, telemetry: true });
      expect(run().telemetry).toEqual(run().telemetry);
    },
    { timeout: 30_000 },
  );

  it(
    "leaves the lore-goal and decided turns null in an unfinished game",
    () => {
      const { telemetry } = template.runGame({ seed: "partial", untilTurn: 6, telemetry: true });
      expect(telemetry.winner).toBeUndefined();
      expect(telemetry.decidedTurn).toBeNull();
      for (const player of Object.values(telemetry.players)) {
        expect(player.loreGoalTurn).toBeNull();
      }
    },
    { timeout: 30_000 },
  );

  it(
    "uses the Pack Rush lore goal (15) for the lore-goal turn",
    () => {
      const packRush = createLorcanaMatchTemplate({
        cardCatalog: CATALOG,
        decks: DECKS,
        matchRules: { loreToWin: 15 },
      });
      let checked = 0;
      for (let seed = 0; seed < 4; seed++) {
        const { rollout, telemetry } = packRush.runGame({
          seed: `pack-rush-${seed}`,
          policy: { kind: "random" },
          telemetry: true,
        });
        if (!telemetry.winner) continue;
        checked += 1;
        const winner = telemetry.players[telemetry.winner]!;
        expect(winner.finalLore).toBeGreaterThanOrEqual(15);
        // The game ends in the command that reaches the goal.
        expect(winner.loreGoalTurn).toBe(rollout.endTurn);
        for (const [playerId, player] of Object.entries(telemetry.players)) {
          if (playerId === telemetry.winner) continue;
          expect(player.finalLore).toBeLessThan(15);
          expect(player.loreGoalTurn).toBeNull();
        }
      }
      expect(checked).toBeGreaterThan(0);
    },
    { timeout: 60_000 },
  );

  describe("lore-goal turn and decided turn on fixed boards", () => {
    const quester = (id: string, lore: number) =>
      createMockCharacter({
        id,
        name: `Telemetry Quester ${id}`,
        cost: 1,
        strength: 1,
        willpower: 5,
        lore,
      });

    it("reaches the goal mid-turn; null decided turn when the loser never led or tied", () => {
      const big = quester("telemetry-big-quester", 3);
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [big], lore: 18, deck: 5 },
        { lore: 0, deck: 5 },
      );
      const collector = createGameTelemetryCollector();
      collector.attach(engine.getServerEngine());
      const turn = engine.getServerEngine().getTurnNumber();
      expect(engine.asPlayerOne().quest(big)).toBeSuccessfulCommand();
      const telemetry = collector.summarize("game-ended");
      expect(telemetry.winner).toBe(PLAYER_ONE as PlayerId);
      expect(telemetry.players[PLAYER_ONE as PlayerId]!.loreGoalTurn).toBe(turn);
      expect(telemetry.players[PLAYER_TWO as PlayerId]!.loreGoalTurn).toBeNull();
      // No turn ended before the win: the mid-turn win has no per-turn entry.
      expect(telemetry.players[PLAYER_ONE as PlayerId]!.lorePerOwnTurn).toEqual([]);
      expect(telemetry.decidedTurn).toBeNull();
    });

    it("is the last turn the loser led or tied, after a lead change", () => {
      const mine = quester("telemetry-mine", 3);
      const theirs = quester("telemetry-theirs", 2);
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [mine], lore: 14, deck: 5 },
        { play: [theirs], lore: 16, deck: 5 },
      );
      const server = engine.getServerEngine();
      // A fixture's first turn has no turnOwnerId; start from a full round later.
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      const collector = createGameTelemetryCollector();
      collector.attach(server);
      const first = server.getTurnNumber();
      // Turn 1: player one quests to 17 and leads 17-16.
      expect(engine.asPlayerOne().quest(mine)).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // Turn 2: player two quests to 18 and leads 18-17.
      expect(engine.asPlayerTwo().quest(theirs)).toBeSuccessfulCommand();
      expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      // Turn 3: player one quests to 20 and wins.
      expect(engine.asPlayerOne().quest(mine)).toBeSuccessfulCommand();
      const telemetry = collector.summarize("game-ended");
      expect(telemetry.winner).toBe(PLAYER_ONE as PlayerId);
      expect(telemetry.decidedTurn).toBe(first + 1);
      const one = telemetry.players[PLAYER_ONE as PlayerId]!;
      const two = telemetry.players[PLAYER_TWO as PlayerId]!;
      expect(one.lorePerOwnTurn).toEqual([17]);
      expect(two.lorePerOwnTurn).toEqual([18]);
      expect(one.loreGoalTurn).toBe(first + 2);
      expect(two.loreGoalTurn).toBeNull();
    });
  });
});

describe("removal records", () => {
  const hero = (id: string, strength: number, willpower: number) =>
    createMockCharacter({ id, name: `Removal ${id}`, cost: 1, strength, willpower, lore: 1 });
  const action = (id: string, effect: unknown) =>
    createMockAction({
      id,
      name: `Removal ${id}`,
      cost: 0,
      abilities: [{ type: "action", effect } as never],
    });
  const turnOf = (engine: LorcanaMultiplayerTestEngine) => engine.getServerEngine().getTurnNumber();
  const removalsOf = (collector: ReturnType<typeof createGameTelemetryCollector>) =>
    collector.summarize("no-actor").removals;
  const observe = (engine: LorcanaMultiplayerTestEngine) => {
    const collector = createGameTelemetryCollector();
    collector.attach(engine.getServerEngine());
    return collector;
  };

  it("records a challenge banish with the attacker as actor", () => {
    const attacker = hero("attacker", 5, 9);
    const defender = hero("defender", 1, 2);
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [attacker], deck: 3 },
      { play: [{ card: defender, exerted: true }], deck: 3 },
    );
    const collector = observe(engine);
    expect(engine.asPlayerOne().challenge(attacker, defender)).toBeSuccessfulCommand();
    expect(removalsOf(collector)).toEqual([
      {
        kind: "challenge",
        actorDefinitionId: attacker.id,
        actorOwner: PLAYER_ONE as PlayerId,
        targetDefinitionId: defender.id,
        targetOwner: PLAYER_TWO as PlayerId,
        turn: turnOf(engine),
      },
    ]);
  });

  it("records a banish effect with its card as actor", () => {
    const victim = hero("banish-victim", 1, 4);
    const banish = action("banish-action", { type: "banish", target: "CHOSEN_CHARACTER" });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [banish], deck: 3 },
      { play: [victim], deck: 3 },
    );
    const collector = observe(engine);
    const target = engine.findCardInstanceId(victim, "play", PLAYER_TWO);
    expect(engine.asPlayerOne().playCard(banish, { targets: [target] })).toBeSuccessfulCommand();
    expect(removalsOf(collector)).toEqual([
      {
        kind: "banish",
        actorDefinitionId: banish.id,
        actorOwner: PLAYER_ONE as PlayerId,
        targetDefinitionId: victim.id,
        targetOwner: PLAYER_TWO as PlayerId,
        turn: turnOf(engine),
      },
    ]);
  });

  it("records lethal effect damage with its card as actor", () => {
    const victim = hero("damage-victim", 1, 2);
    const damage = action("damage-action", {
      type: "deal-damage",
      amount: 3,
      target: "CHOSEN_CHARACTER",
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [damage], deck: 3 },
      { play: [victim], deck: 3 },
    );
    const collector = observe(engine);
    const target = engine.findCardInstanceId(victim, "play", PLAYER_TWO);
    expect(engine.asPlayerOne().playCard(damage, { targets: [target] })).toBeSuccessfulCommand();
    expect(engine.asPlayerTwo().getCardZone(victim)).toBe("discard");
    expect(removalsOf(collector)).toEqual([
      expect.objectContaining({
        kind: "banish",
        actorDefinitionId: damage.id,
        actorOwner: PLAYER_ONE,
        targetDefinitionId: victim.id,
        targetOwner: PLAYER_TWO,
      }),
    ]);
  });

  it("keeps the effect as actor for a banish at the game state check", () => {
    const victim = hero("state-check-victim", 1, 3);
    const shrink = action("shrink-action", {
      type: "modify-stat",
      stat: "willpower",
      modifier: -2,
      duration: "this-turn",
      target: "CHOSEN_CHARACTER",
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [shrink], deck: 3 },
      { play: [{ card: victim, damage: 1 }], deck: 3 },
    );
    const collector = observe(engine);
    const target = engine.findCardInstanceId(victim, "play", PLAYER_TWO);
    expect(engine.asPlayerOne().playCard(shrink, { targets: [target] })).toBeSuccessfulCommand();
    // 1 damage against 3 - 2 = 1 willpower: banished by the game state check.
    expect(engine.asPlayerTwo().getCardZone(victim)).toBe("discard");
    expect(removalsOf(collector)).toEqual([
      expect.objectContaining({
        kind: "banish",
        actorDefinitionId: shrink.id,
        actorOwner: PLAYER_ONE,
        targetDefinitionId: victim.id,
        targetOwner: PLAYER_TWO,
      }),
    ]);
  });

  it("records a banish paid as a cost with no actor", () => {
    const vanisher = createMockCharacter({
      id: "removal-cost-vanisher",
      name: "Removal Cost Vanisher",
      cost: 1,
      abilities: [
        {
          id: "removal-cost-vanish",
          name: "VANISH",
          type: "activated",
          cost: { banishSelf: true },
          effect: { type: "draw", amount: 1, target: "CONTROLLER" },
          text: "VANISH — Banish this character to draw a card.",
        } as never,
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({ play: [vanisher], deck: 3 });
    const collector = observe(engine);
    expect(engine.asPlayerOne().activateAbility(vanisher, "VANISH")).toBeSuccessfulCommand();
    expect(removalsOf(collector)).toEqual([
      {
        kind: "banish",
        actorDefinitionId: null,
        actorOwner: null,
        targetDefinitionId: vanisher.id,
        targetOwner: PLAYER_ONE as PlayerId,
        turn: turnOf(engine),
      },
    ]);
  });

  it("records a forced discard with the effect's card as actor", () => {
    const kept = hero("discard-kept", 1, 1);
    const discard = action("discard-action", {
      type: "discard",
      amount: 1,
      target: "OPPONENT",
      random: true,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [discard], deck: 3 },
      { hand: [kept], deck: 3 },
    );
    const collector = observe(engine);
    expect(engine.asPlayerOne().playCard(discard)).toBeSuccessfulCommand();
    expect(engine.asPlayerTwo().getCardZone(kept)).toBe("discard");
    expect(removalsOf(collector)).toEqual([
      {
        kind: "discard",
        actorDefinitionId: discard.id,
        actorOwner: PLAYER_ONE as PlayerId,
        targetDefinitionId: kept.id,
        targetOwner: PLAYER_TWO as PlayerId,
        turn: turnOf(engine),
      },
    ]);
  });
});
