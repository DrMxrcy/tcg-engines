// Optional mulligan callback for fast rollouts and headless games, and the
// exported opening plan (app ask 3, plan 119).
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import {
  DECK_AWARE_COLOR_PAIR_IDS,
  getAutomatedActionOpeningPlan,
  type DeckAwareOpeningPlan,
  type FastRolloutMulligan,
} from "../index";
import { PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "../testing";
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
const CATALOG = createRecordCardCatalog(
  "telemetry-cards",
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
const zone = (server: ReturnType<typeof template.createServer>, id: string) =>
  server.getState().ctx.zones.private.zoneCards[id] ?? [];

describe("fast rollout mulligan callback", () => {
  for (const firstPlayer of [PLAYER_ONE, PLAYER_TWO]) {
    it(`puts back exactly the named cards for both players (${firstPlayer} on the play)`, () => {
      const server = template.createServer({ seed: `mulligan-${firstPlayer}` });
      expect(server.chooseFirstPlayer(PLAYER_ONE, firstPlayer)).toBeSuccessfulCommand();
      const opening = new Map<string, string[]>(
        [PLAYER_ONE, PLAYER_TWO].map((playerId) => [
          playerId,
          [...zone(server, `hand:${playerId}`)],
        ]),
      );
      const calls: { playerId: PlayerId; onPlay: boolean; putBack: string[]; deckSize: number }[] =
        [];
      const mulligan: FastRolloutMulligan = (hand, deck, onPlay, playerId) => {
        expect(hand.map((card) => card.instanceId)).toEqual(opening.get(playerId)!);
        for (const card of hand) {
          expect(card.definitionId).toBe(
            template.staticResources.instances.get(card.instanceId)!.definitionId,
          );
        }
        expect(deck).toEqual(deck.toSorted());
        // Player one puts back its first two cards, player two its last three.
        const putBack =
          playerId === PLAYER_ONE
            ? hand.slice(0, 2).map((card) => card.instanceId)
            : hand.slice(-3).map((card) => card.instanceId);
        calls.push({ playerId, onPlay, putBack, deckSize: deck.length });
        return putBack;
      };
      server.fastRollout({ seed: "mulligan-only", untilTurn: 0, mulligan });

      expect(calls.map(({ playerId, onPlay }) => [playerId, onPlay]).toSorted()).toEqual(
        [
          [PLAYER_ONE, firstPlayer === PLAYER_ONE],
          [PLAYER_TWO, firstPlayer === PLAYER_TWO],
        ].toSorted(),
      );
      for (const { playerId, putBack, deckSize } of calls) {
        const hand = zone(server, `hand:${playerId}`);
        const deck = zone(server, `deck:${playerId}`);
        expect(hand).toHaveLength(7);
        expect(deck).toHaveLength(deckSize);
        for (const cardId of putBack) {
          expect(hand).not.toContain(cardId);
          expect(deck).toContain(cardId);
        }
        // The kept cards stay, and as many new cards as were put back are drawn.
        const kept = opening.get(playerId)!.filter((cardId) => !putBack.includes(cardId));
        for (const cardId of kept) expect(hand).toContain(cardId);
        expect(hand.filter((cardId) => !opening.get(playerId)!.includes(cardId))).toHaveLength(
          putBack.length,
        );
      }
    });
  }

  it("keeps all seven when the callback returns no card", () => {
    const server = template.createServer({ seed: "mulligan-keep" });
    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    const opening = [PLAYER_ONE, PLAYER_TWO].map((playerId) => [
      ...zone(server, `hand:${playerId}`),
    ]);
    server.fastRollout({ seed: 1, untilTurn: 0, mulligan: () => [] });
    expect([PLAYER_ONE, PLAYER_TWO].map((playerId) => zone(server, `hand:${playerId}`))).toEqual(
      opening,
    );
  });

  it("refuses a card that is not in the hand", () => {
    const server = template.createServer({ seed: "mulligan-bad" });
    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    expect(() =>
      server.fastRollout({ seed: 1, untilTurn: 0, mulligan: () => ["not-a-card"] }),
    ).toThrow(/not in the hand/);
  });

  it("runGame forwards the callback, and plays on from the mulligan", () => {
    const seen: string[] = [];
    const { rollout } = template.runGame({
      seed: "mulligan-run",
      policy: { kind: "random" },
      mulligan: (_hand, _deck, _onPlay, playerId) => {
        seen.push(playerId);
        return [];
      },
    });
    expect(seen.toSorted()).toEqual([PLAYER_ONE, PLAYER_TWO].toSorted());
    expect(rollout.stopReason).toBe("game-ended");
  });

  it("without a callback, seeded games give the same result as before the change", () => {
    // Recorded on ink/app 3aaba0853, before the callback existed.
    expect(template.runGame({ seed: "pin-119", policy: { kind: "random" } }).rollout).toEqual({
      stopReason: "game-ended",
      steps: 58,
      passes: 12,
      failedExecutions: 0,
      startTurn: 0,
      endTurn: 13,
      winner: PLAYER_ONE as PlayerId,
      lore: { [PLAYER_ONE]: 21, [PLAYER_TWO]: 1 },
    });
    const first = template.runGame({ seed: "pin-119", policy: { kind: "first" } });
    expect(first.rollout).toEqual({
      stopReason: "game-ended",
      steps: 44,
      passes: 9,
      failedExecutions: 0,
      startTurn: 0,
      endTurn: 10,
      winner: PLAYER_TWO as PlayerId,
      lore: { [PLAYER_ONE]: 10, [PLAYER_TWO]: 20 },
    });
    expect(zone(first.server, `hand:${PLAYER_ONE}`)).toEqual(["player_one-29", "player_one-9"]);
    expect(zone(first.server, `deck:${PLAYER_TWO}`).slice(0, 5)).toEqual([
      "player_two-4",
      "player_two-12",
      "player_two-38",
      "player_two-25",
      "player_two-16",
    ]);
  });
});

describe("opening plan export", () => {
  it("gives a plan for every ink pair from the package root", () => {
    expect(DECK_AWARE_COLOR_PAIR_IDS.length).toBeGreaterThan(0);
    for (const pair of DECK_AWARE_COLOR_PAIR_IDS) {
      const plan: DeckAwareOpeningPlan = getAutomatedActionOpeningPlan(pair, undefined);
      for (const value of [
        plan.minInkablesToKeep,
        plan.maxUninkablesToKeep,
        plan.maxLateCardsToKeep,
        plan.minEarlyPlayCount,
        plan.preferredTwoDropCount,
      ]) {
        expect(Number.isFinite(value)).toBe(true);
      }
      for (const other of DECK_AWARE_COLOR_PAIR_IDS) {
        expect(getAutomatedActionOpeningPlan(pair, other).minInkablesToKeep).toBeGreaterThanOrEqual(
          0,
        );
      }
    }
  });
});
