// Opt-in ISMCTS policy with determinization (plan 128): the default policy is
// unchanged, the search is deterministic under a seed, it never reads the
// cards the acting seat cannot see, and it never mutates the real server.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type CardInstanceId, type PlayerId } from "#core";
import { chooseIsmctsMove as chooseFromPackageRoot } from "../index";
import { LorcanaServer } from "../lorcana-server";
import { PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "../testing";
import type { LorcanaMatchState } from "../types";
import { computeAutomatedActionStateFingerprint } from "./decision-trace";
import { createLorcanaMatchTemplate } from "./headless-match";
import { chooseIsmctsMove, determinizeLorcanaStateForActor } from "./ismcts-policy";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `ismcts-card-${index}`,
    name: `Ismcts Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);
const CATALOG = createRecordCardCatalog(
  "ismcts-cards",
  Object.fromEntries(ROSTER.map((card) => [card.id, card])),
);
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
const SEARCH = { iterations: 12, seed: "ismcts-test", rolloutMaxTurns: 2 } as const;

/** A server at the start of turn `untilTurn + 1`, after a seeded "first" rollout. */
function midGame(seed: string, matchID: string, untilTurn = 2): LorcanaServer {
  const server = template.createServer({ seed, matchID });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
  server.fastRollout({ seed, untilTurn, policy: { kind: "first" } });
  return server;
}

/**
 * The state's fingerprint without its match and game ids (they differ between
 * servers by design) and its ruleset hash (it embeds the creation time).
 */
function fingerprintWithoutIds(state: LorcanaMatchState): string {
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, matchID: "", gameID: "", rulesetHash: "" },
  });
}

/** `value` with every string and key named in `relabel` replaced. */
function relabelDeep(value: unknown, relabel: ReadonlyMap<string, string>): unknown {
  if (typeof value === "string") return relabel.get(value) ?? value;
  if (Array.isArray(value)) return value.map((item) => relabelDeep(item, relabel));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        relabel.get(key) ?? key,
        relabelDeep(item, relabel),
      ]),
    );
  }
  return value;
}

/**
 * Move the cards the actor cannot see between slots, changing nothing it sees:
 * a relabelling of instance ids across the whole state, so each card takes
 * the other's position, zone entry, slot metadata and history.
 * - The opponent's hand trades with the bottom of its deck.
 * - The opponent's face-down inkwell trades with the top of its deck.
 * - The actor's face-down inkwell trades with the bottom of its deck.
 * - The rest of the actor's deck is rotated by one (a new deck order).
 */
function moveHiddenCards(
  state: LorcanaMatchState,
  actorId: string,
  opponentId: string,
  known: ReadonlySet<string>,
): LorcanaMatchState {
  const zone = (id: string) =>
    (state.ctx.zones.private.zoneCards[id] ?? []).filter((card) => !known.has(card));
  const relabel = new Map<string, string>();
  const swap = (a: string, b: string) => {
    relabel.set(a, b);
    relabel.set(b, a);
  };
  const opponentDeck = zone(`deck:${opponentId}`);
  const opponentHand = zone(`hand:${opponentId}`);
  const opponentInk = zone(`inkwell:${opponentId}`);
  opponentHand.forEach((card, index) => swap(card, opponentDeck[opponentDeck.length - 1 - index]!));
  opponentInk.forEach((card, index) => swap(card, opponentDeck[index]!));
  const actorDeck = zone(`deck:${actorId}`);
  const actorInk = zone(`inkwell:${actorId}`);
  actorInk.forEach((card, index) => swap(card, actorDeck[actorDeck.length - 1 - index]!));
  const rest = actorDeck.slice(0, actorDeck.length - actorInk.length);
  rest.forEach((card, index) => relabel.set(card, rest[(index + 1) % rest.length]!));
  return relabelDeep(state, relabel) as LorcanaMatchState;
}

/** The instance ids the actor's view names (public cards, its hand, reveals it can see). */
function knownToActor(server: LorcanaServer, actorId: string): Set<string> {
  const visible = server.getRuntime().getFilteredView({ role: "player", playerID: actorId }).ctx
    .zones.private;
  const isInstance = (id: string) => template.staticResources.instances.get(id) !== undefined;
  return new Set(
    [
      ...Object.values(visible?.zoneCards ?? {}).flat(),
      ...Object.keys(visible?.cardIndex ?? {}),
    ].filter(isInstance),
  );
}

/** The zones a re-deal may change for `actorId`. */
function hiddenZoneIds(actorId: string, opponentId: string): string[] {
  return [
    `hand:${opponentId}`,
    `deck:${opponentId}`,
    `inkwell:${opponentId}`,
    `deck:${actorId}`,
    `inkwell:${actorId}`,
  ];
}

/** A second server holding `state` under its own match id. */
function serverWithState(state: LorcanaMatchState, matchID: string): LorcanaServer {
  const server = template.createServer({ seed: matchID, matchID });
  server.restoreAuthoritativeSnapshot({
    state: { ...state, ctx: { ...state.ctx, matchID } },
    cardsMaps: template.cardsMaps as never,
  });
  return server;
}

describe("ISMCTS policy", () => {
  it("without the policy option, seeded games are the same as before the change", () => {
    // Recorded on ink/app c41c61cc9 before the ismcts policy existed:
    // [rollout, fingerprintWithoutIds of the final state, telemetry fingerprint].
    const pinned = {
      "random|pin-128-a": [
        {
          stopReason: "game-ended",
          steps: 97,
          passes: 23,
          failedExecutions: 0,
          startTurn: 0,
          endTurn: 24,
          winner: PLAYER_TWO,
          lore: { [PLAYER_ONE]: 14, [PLAYER_TWO]: 20 },
        },
        "8591e445052ad659",
        "7d62a04b4195030b",
      ],
      "random|pin-128-b": [
        {
          stopReason: "game-ended",
          steps: 66,
          passes: 14,
          failedExecutions: 0,
          startTurn: 0,
          endTurn: 15,
          winner: PLAYER_ONE,
          lore: { [PLAYER_ONE]: 20, [PLAYER_TWO]: 5 },
        },
        "de4f601aebccd6e7",
        "9e226b942c169220",
      ],
      "first|pin-128-a": [
        {
          stopReason: "game-ended",
          steps: 52,
          passes: 11,
          failedExecutions: 0,
          startTurn: 0,
          endTurn: 12,
          winner: PLAYER_TWO,
          lore: { [PLAYER_ONE]: 18, [PLAYER_TWO]: 20 },
        },
        "a77586739ad5111f",
        "bb249a4cda9ed56a",
      ],
      "first|pin-128-b": [
        {
          stopReason: "game-ended",
          steps: 45,
          passes: 9,
          failedExecutions: 0,
          startTurn: 0,
          endTurn: 10,
          winner: PLAYER_TWO,
          lore: { [PLAYER_ONE]: 17, [PLAYER_TWO]: 20 },
        },
        "86f24d3551b25ffb",
        "9a99ba8d696bc6f3",
      ],
    } as const;
    for (const kind of ["random", "first"] as const) {
      for (const seed of ["pin-128-a", "pin-128-b"]) {
        const game = template.runGame({
          seed,
          matchID: `pin-128-${kind}-${seed}`,
          policy: { kind },
          telemetry: true,
        });
        const [rollout, stateFingerprint, telemetryFingerprint] =
          pinned[`${kind}|${seed}` as keyof typeof pinned];
        expect(game.rollout).toEqual(rollout as never);
        expect(fingerprintWithoutIds(game.server.getState() as LorcanaMatchState)).toBe(
          stateFingerprint,
        );
        expect(computeAutomatedActionStateFingerprint(game.telemetry as never)).toBe(
          telemetryFingerprint,
        );
      }
    }
  });

  it("gives the same decision for the same seed and budget, and spends the whole budget", () => {
    const server = midGame("ismcts-same", "ismcts-same");
    const first = chooseIsmctsMove(server, SEARCH);
    const second = chooseIsmctsMove(server, SEARCH);
    expect(first.actorId).toBeDefined();
    expect(first.stats.length).toBeGreaterThan(1);
    expect(second).toEqual(first);
    expect(first.iterations).toBe(SEARCH.iterations);
    expect(first.stats.reduce((sum, stat) => sum + stat.visits, 0)).toBe(SEARCH.iterations);
    const most = Math.max(...first.stats.map((stat) => stat.visits));
    expect(first.choice).toEqual(first.stats.find((stat) => stat.visits === most)!.choice);
    // The package root exports the same function.
    expect(chooseFromPackageRoot(server, SEARCH)).toEqual(first);
  });

  it("plays the same game twice under the ismcts policy with the same seed", () => {
    const play = (matchID: string) =>
      template.runGame({
        seed: "ismcts-game",
        matchID,
        untilTurn: 4,
        policy: { kind: "ismcts", iterations: 3, rolloutMaxTurns: 2 },
        telemetry: true,
      });
    const one = play("ismcts-game-1");
    const two = play("ismcts-game-2");
    expect(one.rollout.steps).toBeGreaterThan(0);
    expect(two.rollout).toEqual(one.rollout);
    expect(two.telemetry).toEqual(one.telemetry);
    expect(fingerprintWithoutIds(two.server.getState() as LorcanaMatchState)).toBe(
      fingerprintWithoutIds(one.server.getState() as LorcanaMatchState),
    );
  });

  it("never reads hidden cards: moving them (hands, decks, inkwells) leaves the decision unchanged", () => {
    const base = midGame("ismcts-hidden", "ismcts-hidden-a");
    const actorId = base.getCurrentActorId()!;
    const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
    // G names hidden cards outside the zones (here: an opponent's face-down
    // inkwell card and an actor's deck card among this turn's inkwell moves).
    const named = structuredClone(base.getState()) as LorcanaMatchState;
    const hiddenInk = named.ctx.zones.private.zoneCards[`inkwell:${opponentId}`]!.find(
      (card) => !knownToActor(base, actorId).has(card),
    )!;
    const ownDeckCard = named.ctx.zones.private.zoneCards[`deck:${actorId}`]![3]!;
    named.G.turnMetadata.cardsPutIntoInkwellThisTurn = [hiddenInk, ownDeckCard] as never;
    const real = serverWithState(named, "ismcts-hidden-a2");
    const realState = real.getState() as LorcanaMatchState;
    const other = serverWithState(
      moveHiddenCards(realState, actorId, opponentId, knownToActor(real, actorId)),
      "ismcts-hidden-b",
    );

    // Same seen state; every hidden zone holds other cards or another order.
    const view = (server: LorcanaServer) =>
      server.getRuntime().getFilteredView({ role: "player", playerID: actorId }).ctx.zones;
    expect(view(other)).toEqual(view(real));
    expect(other.getCurrentActorId()).toBe(actorId);
    const cards = (server: LorcanaServer, zoneId: string) =>
      server.getState().ctx.zones.private.zoneCards[zoneId] ?? [];
    for (const zoneId of hiddenZoneIds(actorId, opponentId)) {
      expect(cards(real, zoneId).length).toBeGreaterThan(0);
      expect(cards(other, zoneId)).not.toEqual(cards(real, zoneId));
    }
    expect(cards(other, `hand:${opponentId}`).map(definitionOf)).not.toEqual(
      cards(real, `hand:${opponentId}`).map(definitionOf),
    );

    // The samples are identical, so is everything decided from them.
    const sample = (server: LorcanaServer) => {
      const sampled = determinizeLorcanaStateForActor(server, actorId, "deal");
      return { zones: sampled.ctx.zones, G: sampled.G, time: sampled.ctx.time };
    };
    expect(sample(other)).toEqual(sample(real));
    const decision = chooseIsmctsMove(real, SEARCH);
    expect(chooseIsmctsMove(other, SEARCH)).toEqual(decision);
  });

  it("keeps only the metadata the actor's view shows for a re-dealt slot", () => {
    const base = midGame("ismcts-meta", "ismcts-meta-a");
    const actorId = base.getCurrentActorId()!;
    const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
    const state = structuredClone(base.getState()) as LorcanaMatchState;
    const zones = state.ctx.zones.private;
    const inkCard = zones.zoneCards[`inkwell:${opponentId}`]![0]!;
    const handCard = zones.zoneCards[`hand:${opponentId}`]![0]!;
    const deckCard = zones.zoneCards[`deck:${actorId}`]![0]!;
    const meta = zones.cardMeta as Record<string, unknown>;
    meta[inkCard] = { ...(meta[inkCard] as object), state: "exerted", probe: "leak-ink" };
    meta[handCard] = { probe: "leak-hand" };
    meta[deckCard] = { probe: "leak-deck" };
    const server = serverWithState(state, "ismcts-meta-b");

    for (const seed of ["meta-1", "meta-2", "meta-3"]) {
      const sampled = determinizeLorcanaStateForActor(server, actorId, seed);
      expect(JSON.stringify(sampled.ctx.zones.private.cardMeta)).not.toContain("leak-");
      const dealtInk = sampled.ctx.zones.private.zoneCards[`inkwell:${opponentId}`]![0]!;
      expect(sampled.ctx.zones.private.cardMeta[dealtInk]).toEqual({ state: "exerted" } as never);
    }
  });

  it("re-deals a card facedown under another card and keeps its place", () => {
    const base = midGame("ismcts-under", "ismcts-under-a");
    const actorId = base.getCurrentActorId()!;
    const state = structuredClone(base.getState()) as LorcanaMatchState;
    const zones = state.ctx.zones.private;
    const [parentId] = [PLAYER_ONE, PLAYER_TWO].flatMap(
      (playerId) => zones.zoneCards[`play:${playerId}`] ?? [],
    ) as [CardInstanceId];
    const underId = zones.zoneCards[`deck:${actorId}`]!.pop() as CardInstanceId;
    zones.zoneCards[`limbo:${actorId}`] = [underId];
    zones.cardIndex[underId] = {
      ...zones.cardIndex[underId]!,
      zoneKey: `limbo:${actorId}`,
      index: 0,
    };
    zones.cardMeta[underId] = { stackParentId: parentId, underFacedown: true };
    zones.cardMeta[parentId] = { ...zones.cardMeta[parentId], cardsUnder: [underId] };
    const server = serverWithState(state, "ismcts-under-b");

    const dealt = ["under-1", "under-2", "under-3"].map((seed) => {
      const { cardMeta, zoneCards } = determinizeLorcanaStateForActor(server, actorId, seed).ctx
        .zones.private;
      const cards = zoneCards[`limbo:${actorId}`]!;
      expect(cardMeta[parentId]?.cardsUnder).toEqual(cards as CardInstanceId[]);
      expect(cardMeta[cards[0]!]).toEqual({ stackParentId: parentId, underFacedown: true });
      return cards[0]!;
    });
    expect(dealt.some((id) => id !== underId)).toBe(true);

    // Once the actor must choose among such cards, the candidate moves name this one.
    const choosing = structuredClone(state);
    choosing.G.pendingEffects.push({
      controllerId: actorId,
      chooserId: actorId,
      selectionContext: { kind: "target-selection", cardCandidateIds: [underId] },
    } as never);
    const chooser = serverWithState(choosing, "ismcts-under-c");
    for (const seed of ["under-1", "under-2", "under-3"]) {
      const { zoneCards } = determinizeLorcanaStateForActor(chooser, actorId, seed).ctx.zones
        .private;
      expect(zoneCards[`limbo:${actorId}`]).toEqual([underId]);
    }
  });

  it("makes determinized copies untimed, so a timed match searches alike twice", () => {
    const timed = new LorcanaServer({
      seed: "ismcts-timed",
      matchID: "ismcts-timed",
      gameID: "ismcts-timed-game",
      goingFirst: PLAYER_ONE as PlayerId,
      cardCatalog: CATALOG,
      players: template.players.map((player) => ({ ...player })),
      cardsMaps: template.cardsMaps as never,
      staticResources: template.staticResources,
      reuseStaticResources: true,
      headless: true,
      timeControl: {
        mode: "chess",
        config: {
          initialReserveMs: 3_600_000,
          incrementMs: 0,
          delayMs: 0,
          graceMs: 0,
          resetTimeOnSkipMs: 0,
          lossPolicy: "lose-on-time",
        },
      },
    });
    expect(timed.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    timed.fastRollout({ seed: "ismcts-timed", untilTurn: 2, policy: { kind: "first" } });
    expect(timed.getState().ctx.time.mode).toBe("chess");
    const actorId = timed.getCurrentActorId()!;
    expect(determinizeLorcanaStateForActor(timed, actorId, "timed").ctx.time).toEqual({
      mode: "none",
    });
    const first = chooseIsmctsMove(timed, SEARCH);
    expect(first.iterations).toBe(SEARCH.iterations);
    expect(chooseIsmctsMove(timed, SEARCH)).toEqual(first);
  });

  it("refuses an iteration budget that is not a positive integer", () => {
    const server = midGame("ismcts-budget", "ismcts-budget");
    for (const iterations of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => chooseIsmctsMove(server, { ...SEARCH, iterations })).toThrow(/positive integer/);
    }
  });

  it("deals hidden zones from the unseen cards, keeping sizes and what the actor sees", () => {
    const server = midGame("ismcts-deal", "ismcts-deal");
    const actorId = server.getCurrentActorId()!;
    const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
    const state = server.getState() as LorcanaMatchState;
    const sampled = determinizeLorcanaStateForActor(server, actorId, "deal-sizes");
    const real = state.ctx.zones.private.zoneCards;
    const dealt = sampled.ctx.zones.private.zoneCards;
    for (const zoneId of Object.keys(real)) {
      expect(dealt[zoneId]?.length).toBe(real[zoneId]?.length);
    }
    // Public zones and the actor's hand stay; hidden zones only trade cards
    // among the same owner's unseen cards.
    for (const zoneId of [`hand:${actorId}`, `play:${actorId}`, `play:${opponentId}`]) {
      expect(dealt[zoneId]).toEqual(real[zoneId]);
    }
    for (const owner of [actorId, opponentId]) {
      const hidden = (zones: typeof real) =>
        [
          ...(owner === actorId ? [] : (zones[`hand:${owner}`] ?? [])),
          ...(zones[`deck:${owner}`] ?? []),
          ...(zones[`inkwell:${owner}`] ?? []),
        ].toSorted();
      expect(hidden(dealt)).toEqual(hidden(real));
    }
    for (const [cardId, entry] of Object.entries(sampled.ctx.zones.private.cardIndex)) {
      expect(dealt[entry.zoneKey]).toContain(cardId);
    }
    expect(sampled.ctx.matchID).not.toBe(state.ctx.matchID);
    // Every hidden zone is actually re-dealt in some seed.
    const samples = ["deal-1", "deal-2", "deal-3", "deal-4", "deal-5"].map(
      (seed) => determinizeLorcanaStateForActor(server, actorId, seed).ctx.zones.private.zoneCards,
    );
    for (const zoneId of hiddenZoneIds(actorId, opponentId)) {
      expect((real[zoneId] ?? []).length).toBeGreaterThan(0);
      expect(
        samples.some((zones) => JSON.stringify(zones[zoneId]) !== JSON.stringify(real[zoneId])),
      ).toBe(true);
    }
  });

  it("leaves no zone entry for an unseen card that is not dealt", () => {
    const base = midGame("ismcts-undealt", "ismcts-undealt-a");
    const actorId = base.getCurrentActorId()!;
    const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
    // One of the opponent's cards is outside every zone: its pool has one card
    // more than its hidden slots.
    const state = structuredClone(base.getState()) as LorcanaMatchState;
    const zones = state.ctx.zones.private;
    const outside = zones.zoneCards[`deck:${opponentId}`]!.pop()!;
    delete zones.cardIndex[outside];
    delete zones.cardMeta[outside];
    const server = serverWithState(state, "ismcts-undealt-b");

    for (const seed of ["undealt-1", "undealt-2", "undealt-3", "undealt-4", "undealt-5"]) {
      const sampled = determinizeLorcanaStateForActor(server, actorId, seed).ctx.zones.private;
      for (const [cardId, entry] of Object.entries(sampled.cardIndex)) {
        expect(sampled.zoneCards[entry.zoneKey]).toContain(cardId);
      }
    }
  });

  it("leaves the real server's state untouched", () => {
    const server = midGame("ismcts-pure", "ismcts-pure");
    const before = computeAutomatedActionStateFingerprint(server.getState());
    const stateId = server.getStateID();
    chooseIsmctsMove(server, SEARCH);
    determinizeLorcanaStateForActor(server, server.getCurrentActorId()!, "pure");
    expect(computeAutomatedActionStateFingerprint(server.getState())).toBe(before);
    expect(server.getStateID()).toBe(stateId);
    // The server still plays on normally.
    expect(server.fastRollout({ seed: "after", maxTurns: 1 }).failedExecutions).toBe(0);
  });

  it("uses no Math.random and no clock", () => {
    const source = readFileSync(new URL("./ismcts-policy.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/Math\.random\(|Date\.now\(|new Date\(|performance\.now\(/);
  });
});
