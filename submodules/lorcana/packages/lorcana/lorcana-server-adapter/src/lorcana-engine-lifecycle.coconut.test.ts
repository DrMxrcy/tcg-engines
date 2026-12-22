import { describe, expect, it } from "bun:test";
import { pickLorcanaCoconutStartingPlayer, type MatchState } from "@tcg/lorcana-engine";
import { allCoconuts, allCoconutsById, withCoconuts } from "@tcg/lorcana-cards/cards/coconut";
import type { CardsMaps } from "@tcg/shared/game-adapter";
import { lorcanaServerAdapter } from "./adapter";
import {
  lorcanaCreateServerEngine,
  lorcanaRestoreEngine,
  lorcanaSerializeEngine,
  type LorcanaServerEngineCreateInput,
} from "./lorcana-engine-lifecycle";
import { LorcanaServerEngine } from "./lorcana-server-engine";

const SEATS = ["p1", "p2", "p3", "p4"];

/** 60 copies of Bashful - Hopeless Romantic (set 002, short id "0Tb") per seat. */
function decksFor(seats: readonly string[]): CardsMaps {
  return lorcanaServerAdapter.buildCardInstances(
    seats.map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 60 }] })),
  );
}

/** The decks plus a Coconut per seat; Robin Hood brings Robin's Bow from outside the game. */
function coconutMatch(seats: readonly string[]) {
  const ids = ["coconut-014", "coconut-001", "coconut-004", "coconut-031"];
  return withCoconuts({
    cardsMaps: decksFor(seats),
    coconuts: Object.fromEntries(seats.map((seat, i) => [seat, allCoconutsById[ids[i]!]!])),
  });
}

function coconutInput(
  seats: readonly string[],
  extra: Partial<LorcanaServerEngineCreateInput> = {},
): LorcanaServerEngineCreateInput {
  const { cardsMaps, matchRules } = coconutMatch(seats);
  return {
    gameSlug: "lorcana",
    seed: "coconut-seed",
    player1Id: seats[0]!,
    player2Id: seats[1]!,
    playerIds: seats,
    cardsMaps,
    preset: "coconut",
    matchRules,
    ...extra,
  } as LorcanaServerEngineCreateInput;
}

function stateOf(engine: unknown): MatchState {
  return (engine as LorcanaServerEngine).getState() as MatchState;
}

describe("lorcanaCreateServerEngine coconut preset", () => {
  it("opens a 4-seat Coconut game at the mulligan: 25 lore, each Coconut outside the deck", async () => {
    const input = coconutInput(SEATS);
    const state = stateOf(await lorcanaCreateServerEngine(input));
    const starting = pickLorcanaCoconutStartingPlayer("coconut-seed", SEATS);
    expect(state.ctx.status.phase).toBe("mulligan");
    expect(state.ctx.status.otp).toBe(starting);
    const G = state.G as { matchRules?: unknown; loreToWin?: Record<string, number> };
    expect(G.matchRules).toEqual({ loreToWin: 25 });
    const zones = (
      state.ctx as unknown as {
        zones: { private: { zoneCards: Record<string, string[]> } };
      }
    ).zones.private.zoneCards;
    const coconuts = input.matchRules!.coconut!.cardIds;
    for (const seat of SEATS) {
      expect(G.loreToWin?.[seat]).toBe(25);
      expect(zones[`command:${seat}`]).toEqual([coconuts[seat]!]);
    }
  });

  it("seats a 3-player Coconut game", async () => {
    const seats = SEATS.slice(0, 3);
    const state = stateOf(await lorcanaCreateServerEngine(coconutInput(seats)));
    expect(state.ctx.status.otp).toBe(pickLorcanaCoconutStartingPlayer("coconut-seed", seats));
  });

  it("passes on the cards a Coconut brings from outside the game (Robin's Bow)", async () => {
    const input = coconutInput(SEATS);
    const [bow] = input.matchRules!.coconut!.collectionCardIds!.p1!;
    expect(bow).toBeDefined();
    const state = stateOf(await lorcanaCreateServerEngine(input));
    const zones = (
      state.ctx as unknown as { zones: { private: { zoneCards: Record<string, string[]> } } }
    ).zones.private.zoneCards;
    expect(zones["collection:p1"]).toEqual([bow!]);
  });

  it("seats every Coconut", async () => {
    for (const coconut of allCoconuts) {
      const seats = SEATS.slice(0, 3);
      const { cardsMaps, matchRules } = withCoconuts({
        cardsMaps: decksFor(seats),
        coconuts: Object.fromEntries(seats.map((seat) => [seat, coconut])),
      });
      const input = { ...coconutInput(seats), cardsMaps, matchRules };
      expect(stateOf(await lorcanaCreateServerEngine(input)).ctx.status.phase).toBe("mulligan");
    }
  });

  it("restores a saved Coconut game", async () => {
    const input = coconutInput(SEATS);
    const engine = await lorcanaCreateServerEngine(input);
    const snapshot = lorcanaSerializeEngine(engine, input.cardsMaps);
    const restored = await lorcanaRestoreEngine(snapshot, {
      gameSlug: "lorcana",
      seed: "coconut-seed",
      player1Id: "p1",
      player2Id: "p2",
      playerIds: SEATS,
    });
    expect(stateOf(restored)).toEqual(stateOf(engine));
    const board = (restored as LorcanaServerEngine).engine.getBoard();
    expect(JSON.stringify(board)).toContain("coconut-014");
  });

  it("rejects a normal card named as a Coconut", async () => {
    const input = coconutInput(SEATS);
    const cardIds = { ...input.matchRules!.coconut!.cardIds, p2: input.cardsMaps.owners.p2![0]! };
    await expect(
      lorcanaCreateServerEngine({ ...input, matchRules: { coconut: { cardIds } } }),
    ).rejects.toThrow("is not a Coconut");
  });

  it("rejects 2 seats, a seat without a Coconut, other match rules and a first-player chooser", async () => {
    await expect(lorcanaCreateServerEngine(coconutInput(["p1", "p2"]))).rejects.toThrow(
      "3 to 4 seats, got 2",
    );
    const input = coconutInput(SEATS);
    const { p4: _dropped, ...threeCoconuts } = input.matchRules!.coconut!.cardIds;
    await expect(
      lorcanaCreateServerEngine({ ...input, matchRules: { coconut: { cardIds: threeCoconuts } } }),
    ).rejects.toThrow("every seat needs a Coconut");
    await expect(
      lorcanaCreateServerEngine({ ...input, matchRules: { ...input.matchRules, loreToWin: 20 } }),
    ).rejects.toThrow("matchRules { coconut: { cardIds } } only");
    await expect(lorcanaCreateServerEngine({ ...input, matchRules: undefined })).rejects.toThrow(
      "matchRules { coconut: { cardIds } } only",
    );
    await expect(
      lorcanaCreateServerEngine({ ...input, firstPlayerChooserId: "p2" }),
    ).rejects.toThrow("omit firstPlayerChooserId");
  });
});
