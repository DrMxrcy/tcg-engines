import { describe, expect, it } from "bun:test";
import { pickLorcanaPodStartingPlayer, type MatchState } from "@tcg/lorcana-engine";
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

function cardsMapsFor(seats: readonly string[]): CardsMaps {
  // Bashful - Hopeless Romantic (set 002, short id "0Tb"), a plain 60-card deck per seat.
  return lorcanaServerAdapter.buildCardInstances(
    seats.map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 60 }] })),
  );
}

function podInput(
  seats: readonly string[],
  extra: Partial<LorcanaServerEngineCreateInput> = {},
): LorcanaServerEngineCreateInput {
  return {
    gameSlug: "lorcana",
    seed: "pod-seed",
    player1Id: seats[0]!,
    player2Id: seats[1]!,
    playerIds: seats,
    cardsMaps: cardsMapsFor(seats),
    preset: "pod",
    ...extra,
  } as LorcanaServerEngineCreateInput;
}

function stateOf(engine: unknown): MatchState {
  return (engine as LorcanaServerEngine).getState() as MatchState;
}

describe("lorcanaCreateServerEngine pod preset", () => {
  it("opens a 4-seat pod at the mulligan with the seeded random starting player", async () => {
    const engine = await lorcanaCreateServerEngine(podInput(SEATS));
    const state = stateOf(engine);
    const starting = pickLorcanaPodStartingPlayer("pod-seed", SEATS);
    expect(state.ctx.status.phase).toBe("mulligan");
    expect(state.ctx.status.otp).toBe(starting);
    expect(state.ctx.status.pendingMulligan?.[0]).toBe(starting);
    // The normal rules: no match rule options, 20 lore for every seat.
    const G = state.G as { matchRules?: unknown; loreToWin?: Record<string, number> };
    expect(G.matchRules).toBeUndefined();
    for (const seat of SEATS) expect(G.loreToWin?.[seat] ?? 20).toBe(20);
  });

  it("picks the same starting player for the same seed, and different ones across seeds", async () => {
    const starts = new Set<string>();
    for (let index = 0; index < 16; index += 1) {
      const seed = `pod-${index}`;
      const first = stateOf(await lorcanaCreateServerEngine(podInput(SEATS, { seed })));
      const again = stateOf(await lorcanaCreateServerEngine(podInput(SEATS, { seed })));
      expect(again.ctx.status.otp).toBe(first.ctx.status.otp);
      starts.add(String(first.ctx.status.otp));
    }
    expect(starts.size).toBeGreaterThan(1);
  });

  it("seats a 3-player pod", async () => {
    const seats = SEATS.slice(0, 3);
    const state = stateOf(await lorcanaCreateServerEngine(podInput(seats)));
    expect(state.ctx.status.otp).toBe(pickLorcanaPodStartingPlayer("pod-seed", seats));
  });

  it("rejects a 2-seat pod, an unknown preset, and options the preset replaces", async () => {
    await expect(lorcanaCreateServerEngine(podInput(["p1", "p2"]))).rejects.toThrow(
      "3 to 4 seats, got 2",
    );
    await expect(
      lorcanaCreateServerEngine(podInput(SEATS, { preset: "draft" as "pod" })),
    ).rejects.toThrow('unknown match preset "draft"');
    await expect(
      lorcanaCreateServerEngine(podInput(SEATS, { matchRules: { loreToWin: 15 } })),
    ).rejects.toThrow("omit matchRules");
    await expect(
      lorcanaCreateServerEngine(podInput(SEATS, { firstPlayerChooserId: "p2" })),
    ).rejects.toThrow("omit firstPlayerChooserId");
  });

  it("refuses a snapshot without its card ids, even with the decks at hand", async () => {
    const input = podInput(SEATS);
    const { cardsMaps: _dropped, ...snapshot } = lorcanaSerializeEngine(
      await lorcanaCreateServerEngine(input),
      input.cardsMaps,
    );
    const deck = [{ cardPublicId: "0Tb", quantity: 60 }];
    await expect(
      lorcanaRestoreEngine(snapshot, {
        gameSlug: "lorcana",
        seed: "pod-seed",
        player1Id: "p1",
        player2Id: "p2",
        playerIds: SEATS,
        historicDecks: { player1Deck: deck, player2Deck: deck },
      }),
    ).rejects.toThrow("no cardsMaps");
  });

  it("restores a pod with its starting player", async () => {
    const created = await lorcanaCreateServerEngine(podInput(SEATS));
    const snapshot = lorcanaSerializeEngine(created, cardsMapsFor(SEATS));
    const restored = await lorcanaRestoreEngine(snapshot, {
      gameSlug: "lorcana",
      seed: "pod-seed",
      player1Id: "p1",
      player2Id: "p2",
      playerIds: SEATS,
    });
    expect(stateOf(restored).ctx.status.otp).toBe(stateOf(created).ctx.status.otp);
    expect(restored.getStateID()).toBe(created.getStateID());
  });
});
