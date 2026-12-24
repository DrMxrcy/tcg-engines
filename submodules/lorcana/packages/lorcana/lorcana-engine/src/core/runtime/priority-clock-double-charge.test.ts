import { describe, it, expect } from "bun:test";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../testing/lorcana-multiplayer-test-engine";
import { settleClocks } from "./time-control";
import { createInitialTCGCtx } from "./types";
import type { MatchState, PriorityClockConfig, PriorityClockContext } from "./types";

const config: PriorityClockConfig = {
  perPriorityWindowMs: 30_000,
  reserveMs: 600_000,
  perMoveBonusMs: 5_000,
  endGameBaselineMs: 0,
  graceMs: 0,
  onWindowExpiry: "auto-pass-if-legal-else-forfeit",
  onReserveExpiry: "lose-on-time",
};

function createPriorityState(): MatchState {
  const ctx = createInitialTCGCtx({
    matchID: "match-123",
    gameID: "lorcana",
    rulesetHash: "ruleset-v1",
    timeConfig: { mode: "priority" as const, config },
  });
  const time = ctx.time as PriorityClockContext;
  time.players["p1"] = {
    reserveMsRemaining: config.reserveMs,
    totalConsumedMs: 0,
    movesMade: 0,
    lastUpdatedAtMs: 1000,
    totalWindowOverageMs: 0,
    moveBonusMsGranted: 0,
    windowTimeouts: 0,
  };
  time.players["p2"] = { ...time.players["p1"] };
  time.running = true;
  time.activePlayerID = "p1";
  time.startedAtMs = 1000;
  time.prioritySeq = 1;
  time.activeWindow = { playerID: "p1", prioritySeq: 1, windowMs: 30_000, deadlineMs: 31_000 };
  return { G: { turn: 1 } as any, ctx } as MatchState;
}

describe("priority clock: overage is charged once", () => {
  it("two settlements in one overdue window burn 10s of reserve for 10s of overage", () => {
    const first = settleClocks(createPriorityState(), 40_000); // 9s over the window
    const second = settleClocks(first, 41_000); // 1s later, same window
    const p1 = (second.ctx.time as PriorityClockContext).players["p1"];
    // 10s past the deadline in total. Buggy engine: 600_000 - 9_000 - 10_000 = 581_000.
    expect(p1.reserveMsRemaining).toBe(590_000);
    expect(p1.totalWindowOverageMs).toBe(10_000);
    // One expired window is one window timeout, not one per settlement.
    expect(p1.windowTimeouts).toBe(1);
  });

  it("the next player gets a full window when the turn passes", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 5 },
      { deck: 5 },
      { timeControl: { mode: "priority", config } },
    );
    const runtime = g.getServerEngine().getRuntime();
    const clock = () => runtime.getState().ctx.time as PriorityClockContext;
    const now = clock().startedAtMs! + 20_000;
    const passed = runtime.processCommand(
      { commandID: "pass", move: "passTurn", input: { args: {} } },
      CANONICAL_PLAYER_ONE,
      runtime.getCurrentStateID(),
      now,
      "player",
    );
    expect(passed.success).toBe(true);
    expect(clock().activePlayerID).toBe(CANONICAL_PLAYER_TWO);
    expect(clock().activeWindow).toMatchObject({
      playerID: CANONICAL_PLAYER_TWO,
      deadlineMs: now + config.perPriorityWindowMs,
    });
  });
});
