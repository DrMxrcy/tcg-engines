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
      },
    ]),
  );
  const ownerOf = (state: LorcanaMatchState) =>
    state.ctx.status.gameSegment === "mainGame" ? state.ctx.status.turnOwnerId : undefined;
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
    const nextOwner = ownerOf(next);
    const nextTurn = next.ctx.status.turn ?? 0;
    if (nextOwner !== owner || nextTurn !== turn) {
      if (owner) {
        const ended = per.get(owner)!;
        ended.ended += 1;
        if (ended.ended === 4)
          ended.turn4Lore = (next.G.lore as Record<string, number> | undefined)?.[owner] ?? 0;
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
      cards,
    };
  }
  return players;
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
        expect(telemetry.players).toEqual(
          referenceTelemetry(
            initial,
            records,
            definitionOf,
            isInkable,
          ) as HeadlessGameTelemetry["players"],
        );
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
});
