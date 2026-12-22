import { describe, expect, it } from "bun:test";
import { pickLorcanaCoconutStartingPlayer, type MatchState } from "@tcg/lorcana-engine";
import type { CardsMaps } from "@tcg/shared/game-adapter";
import { lorcanaServerAdapter } from "./adapter";
import {
  lorcanaCreateServerEngine,
  type LorcanaServerEngineCreateInput,
} from "./lorcana-engine-lifecycle";
import { LorcanaServerEngine } from "./lorcana-server-engine";

const SEATS = ["p1", "p2", "p3", "p4"];

function cardsMapsFor(seats: readonly string[]): CardsMaps {
  // Bashful - Hopeless Romantic (set 002, short id "0Tb"): 60 cards plus one instance
  // standing in for each seat's Coconut (Coconut card data comes later, plan 157).
  return lorcanaServerAdapter.buildCardInstances(
    seats.map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 61 }] })),
  );
}

/** Each seat's Coconut: the first card instance it owns. */
function coconutsOf(cardsMaps: CardsMaps, seats: readonly string[]): Record<string, string> {
  return Object.fromEntries(seats.map((seat) => [seat, cardsMaps.owners[seat]![0]!]));
}

function coconutInput(
  seats: readonly string[],
  extra: Partial<LorcanaServerEngineCreateInput> = {},
): LorcanaServerEngineCreateInput {
  const cardsMaps = cardsMapsFor(seats);
  return {
    gameSlug: "lorcana",
    seed: "coconut-seed",
    player1Id: seats[0]!,
    player2Id: seats[1]!,
    playerIds: seats,
    cardsMaps,
    preset: "coconut",
    matchRules: { coconut: { cardIds: coconutsOf(cardsMaps, seats) } },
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
    const bow = input.cardsMaps.owners.p1![1]!;
    const { cardIds } = input.matchRules!.coconut!;
    const state = stateOf(
      await lorcanaCreateServerEngine({
        ...input,
        matchRules: { coconut: { cardIds, collectionCardIds: { p1: [bow] } } },
      }),
    );
    const zones = (
      state.ctx as unknown as { zones: { private: { zoneCards: Record<string, string[]> } } }
    ).zones.private.zoneCards;
    expect(zones["collection:p1"]).toEqual([bow]);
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
