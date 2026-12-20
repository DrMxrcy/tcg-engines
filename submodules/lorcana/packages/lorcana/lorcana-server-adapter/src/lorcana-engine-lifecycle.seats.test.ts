import { describe, expect, it } from "bun:test";
import type { LorcanaServer, MatchState } from "@tcg/lorcana-engine";
import type { CardsMaps } from "@tcg/shared/game-adapter";
import type { TimeControlConfig } from "@tcg/shared/game-engine";
import { lorcanaServerAdapter } from "./adapter";
import {
  lorcanaCreateServerEngine,
  lorcanaRestoreEngine,
  lorcanaSerializeEngine,
  type LorcanaServerEngineCreateInput,
} from "./lorcana-engine-lifecycle";
import { LorcanaServerEngine } from "./lorcana-server-engine";

const CHESS: TimeControlConfig = { mode: "chess", initialReserveMs: 600_000 };

function cardsMapsFor(seats: readonly string[]): CardsMaps {
  // Bashful - Hopeless Romantic (set 002, short id "0Tb"), a plain 60-card deck per seat.
  return lorcanaServerAdapter.buildCardInstances(
    seats.map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 60 }] })),
  );
}

function createInput(
  seats: readonly string[],
  extra: Partial<LorcanaServerEngineCreateInput> = {},
): LorcanaServerEngineCreateInput {
  return {
    gameSlug: "lorcana",
    seed: "seats-seed",
    player1Id: seats[0]!,
    player2Id: seats[1]!,
    ...(seats.length > 2 ? { playerIds: seats } : {}),
    cardsMaps: cardsMapsFor(seats),
    timeControl: CHESS,
    ...extra,
  } as LorcanaServerEngineCreateInput;
}

function stateOf(engine: unknown): MatchState {
  return (engine as LorcanaServerEngine).getState() as MatchState;
}

function clockSeats(state: MatchState): string[] {
  const time = state.ctx.time;
  return time.mode === "none" ? [] : Object.keys(time.players).sort();
}

describe("lorcanaCreateServerEngine seats", () => {
  it("keeps the 2-player call shape: two seats, two clocks", async () => {
    const engine = await lorcanaCreateServerEngine(createInput(["p1", "p2"]));
    expect(clockSeats(stateOf(engine))).toEqual(["p1", "p2"]);
  });

  it("seats 3 players and runs one clock per player", async () => {
    const engine = await lorcanaCreateServerEngine(createInput(["p1", "p2", "p3"]));
    const state = stateOf(engine);
    expect(clockSeats(state)).toEqual(["p1", "p2", "p3"]);
    const time = state.ctx.time;
    if (time.mode !== "chess") throw new Error("expected a chess clock");
    for (const seat of ["p1", "p2", "p3"]) {
      expect(time.players[seat]?.reserveMsRemaining).toBe(600_000);
    }
  });

  it("seats 4 players and lets the fourth seat choose who goes first", async () => {
    const engine = await lorcanaCreateServerEngine(
      createInput(["p1", "p2", "p3", "p4"], { firstPlayerChooserId: "p4" }),
    );
    const state = stateOf(engine);
    expect(clockSeats(state)).toEqual(["p1", "p2", "p3", "p4"]);
    expect(state.ctx.status.choosingFirstPlayer).toBe("p4");
  });

  it("forwards matchRules to the engine", async () => {
    const engine = await lorcanaCreateServerEngine(
      createInput(["p1", "p2", "p3"], { matchRules: { loreToWin: 15 } }),
    );
    const G = stateOf(engine).G as { matchRules?: { loreToWin?: number } };
    expect(G.matchRules?.loreToWin).toBe(15);
  });

  it("rejects seat lists the engine cannot host", async () => {
    await expect(
      lorcanaCreateServerEngine(createInput(["p1", "p2", "p3", "p4", "p5"])),
    ).rejects.toThrow("2 to 4 seats");
    await expect(lorcanaCreateServerEngine(createInput(["p1", "p2", "p2"]))).rejects.toThrow(
      "distinct",
    );
    await expect(
      lorcanaCreateServerEngine(createInput(["p1", "p2", "p3"], { player2Id: "p3" })),
    ).rejects.toThrow("must start with player1Id");
    await expect(
      lorcanaCreateServerEngine(createInput(["p1", "p2", "p3"], { firstPlayerChooserId: "p9" })),
    ).rejects.toThrow("must match one of the seats");
  });

  it("keeps the 2-player chooser error unchanged", async () => {
    await expect(
      lorcanaCreateServerEngine(createInput(["p1", "p2"], { firstPlayerChooserId: "p9" })),
    ).rejects.toThrow('must match player1Id ("p1") or player2Id ("p2")');
  });
});

describe("lorcanaRestoreEngine seats", () => {
  it("restores a 3-player match with all three seats and clocks", async () => {
    const seats = ["p1", "p2", "p3"];
    const created = await lorcanaCreateServerEngine(createInput(seats));
    const snapshot = lorcanaSerializeEngine(created, cardsMapsFor(seats));
    const restored = await lorcanaRestoreEngine(snapshot, {
      gameSlug: "lorcana",
      seed: "seats-seed",
      player1Id: "p1",
      player2Id: "p2",
      playerIds: seats,
    });
    expect(clockSeats(stateOf(restored))).toEqual(seats);
    expect(restored.getStateID()).toBe(created.getStateID());
  });
});

describe("LorcanaServerEngine timeout with a third seat", () => {
  it("does not let a requester skip an opponent who is not holding priority", () => {
    const now = Date.now();
    const clock = (reserveMsRemaining: number, isInNegativeTime: boolean) => ({
      reserveMsRemaining,
      totalConsumedMs: 0,
      movesMade: 0,
      lastUpdatedAtMs: now,
      timeoutCount: 0,
      isInNegativeTime,
    });
    const state = {
      ctx: {
        _stateID: 3,
        time: {
          mode: "chess",
          running: false,
          activePlayerID: "p3",
          players: { p1: clock(60_000, false), p2: clock(-1, true), p3: clock(60_000, false) },
          config: {
            initialReserveMs: 60_000,
            incrementMs: 0,
            delayMs: 0,
            graceMs: 0,
            resetTimeOnSkipMs: 45_000,
            lossPolicy: "lose-on-time",
          },
        },
      },
    };
    const engine = new LorcanaServerEngine({ getState: () => state } as unknown as LorcanaServer);

    expect(
      engine.evaluateOpponentTimeout({
        requesterPlayerId: "p1",
        opponentPlayerId: "p2",
        nowMs: now,
      }).skip,
    ).toEqual({ allowed: false, reason: "within_limit" });
  });
});
