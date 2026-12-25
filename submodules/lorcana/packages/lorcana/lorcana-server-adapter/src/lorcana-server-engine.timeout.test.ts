import { describe, expect, it } from "bun:test";
import {
  settleClocks,
  type ChessClockContext,
  type LorcanaServer,
  type MatchState,
} from "@tcg/lorcana-engine";
import type { DispatchContext } from "@tcg/shared/game-engine";
import { lorcanaServerAdapter } from "./adapter";
import {
  lorcanaCreateServerEngine,
  type LorcanaServerEngineCreateInput,
} from "./lorcana-engine-lifecycle";
import { LorcanaServerEngine } from "./lorcana-server-engine";

function timedState(activePlayerID = "p2", timeoutCount = 0) {
  const now = Date.now();
  return {
    ctx: {
      _stateID: 7,
      time: {
        mode: "chess",
        running: false,
        activePlayerID,
        players: {
          p1: {
            reserveMsRemaining: 60_000,
            totalConsumedMs: 0,
            movesMade: 0,
            lastUpdatedAtMs: now,
            timeoutCount: 0,
            isInNegativeTime: false,
          },
          p2: {
            reserveMsRemaining: -1,
            totalConsumedMs: 60_001,
            movesMade: 0,
            lastUpdatedAtMs: now,
            timeoutCount,
            isInNegativeTime: true,
          },
        },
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
}

async function createTimedGame(): Promise<LorcanaServerEngine> {
  return (await lorcanaCreateServerEngine({
    gameSlug: "lorcana",
    seed: "skip-reset",
    player1Id: "p1",
    player2Id: "p2",
    cardsMaps: lorcanaServerAdapter.buildCardInstances(
      ["p1", "p2"].map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 60 }] })),
    ),
    timeControl: { mode: "chess", initialReserveMs: 600_000 },
  } as LorcanaServerEngineCreateInput)) as LorcanaServerEngine;
}

describe("LorcanaServerEngine timeout recovery", () => {
  it("owns timeout evaluation instead of leaking Lorcana state into platform", () => {
    const state = timedState();
    const engine = new LorcanaServerEngine({
      getState: () => state,
    } as unknown as LorcanaServer);

    expect(
      engine.evaluateOpponentTimeout({
        requesterPlayerId: "p1",
        opponentPlayerId: "p2",
        nowMs: Date.now(),
      }),
    ).toMatchObject({
      skip: {
        allowed: true,
        timeout: "first",
        stallerPlayerId: "p2",
        timeoutCount: 0,
        forceDrop: false,
        resetTimeOnSkipMs: 45_000,
      },
      drop: { allowed: true, reason: "timeout_allowed" },
    });
  });

  // Plan 354
  it("a player who never acts still runs out of time after the host clock went back", async () => {
    const engine = await createTimedGame();
    const time = () => (engine.engine.getState() as MatchState).ctx.time as ChessClockContext;
    const staller = time().activePlayerID!;
    const start = time().startedAtMs!;
    const evaluate = (nowMs: number) =>
      engine.evaluateOpponentTimeout({
        requesterPlayerId: staller === "p1" ? "p2" : "p1",
        opponentPlayerId: staller,
        nowMs,
      }).drop.allowed;
    expect(evaluate(start - 3_600_000)).toBe(false);
    expect(evaluate(start - 3_600_000 + 590_000)).toBe(false);
    expect(evaluate(start - 3_600_000 + 700_000)).toBe(true);
  });

  // Plan 314: the reset changes the clock and nothing else.
  for (const [previousTimeoutCount, timeoutCount] of [
    [0, 1],
    [-1, 0],
  ] as const) {
    it(`resets a stalling player's clock and keeps the game's logs (count ${timeoutCount})`, async () => {
      const engine = await createTimedGame();
      const server = engine.engine;
      const context = { gameId: "skip-reset", sourceAuthority: "server" } as DispatchContext;
      for (let i = 0; i < 12 && !["p1", "p2"].some((id) => server.canUndo(id)); i += 1) {
        expect(engine.takeAutomatedAction({}, context).finalResult.success).toBe(true);
      }
      const clock = () => (server.getState() as MatchState).ctx.time as ChessClockContext;
      const staller = clock().activePlayerID!;
      expect(server.canUndo(staller)).toBe(true);
      const eventSeq = () => server.getRuntime().createRuntimeSnapshot().nextGameEventSeq;
      const [logs, moves, seq] = [
        server.getMoveLogHistory().length,
        server.getMoveHistory().length,
        eventSeq(),
      ];
      expect(logs).toBeGreaterThan(0);

      // The staller's decision takes 40 seconds before the reset.
      const start = clock().startedAtMs!;
      const realNow = Date.now;
      Date.now = () => start + 40_000;
      try {
        engine.resetPlayerTimeAfterSkip(staller, { resetMs: 30_000, previousTimeoutCount });
      } finally {
        Date.now = realNow;
      }

      expect(server.getMoveLogHistory()).toHaveLength(logs);
      expect(server.getMoveHistory()).toHaveLength(moves);
      expect(eventSeq()).toBe(seq);
      expect(server.canUndo(staller)).toBe(false);
      expect(server.canUndoToTurnStart(staller)).toBe(false);
      expect(clock().players[staller]).toMatchObject({ reserveMsRemaining: 30_000, timeoutCount });
      const settled = settleClocks(server.getState() as MatchState, start + 41_000).ctx
        .time as ChessClockContext;
      expect(settled.players[staller]?.reserveMsRemaining).toBe(29_000);
    });
  }

  // Plan 350
  it("lets the next player go back to the start of their turn after a skip", async () => {
    const engine = await createTimedGame();
    const server = engine.engine;
    const context = { gameId: "skip-reset", sourceAuthority: "server" } as DispatchContext;
    const turn = () => (server.getState() as MatchState).ctx.status.turn ?? 0;
    const botMove = () =>
      expect(engine.takeAutomatedAction({}, context).finalResult.success).toBe(true);
    for (let i = 0; i < 30 && turn() < 2; i += 1) botMove();
    expect(turn()).toBe(2);
    const next = ((server.getState() as MatchState).ctx.time as ChessClockContext).activePlayerID!;
    const staller = next === "p1" ? "p2" : "p1";

    engine.resetPlayerTimeAfterSkip(staller, { resetMs: 30_000, previousTimeoutCount: 0 });
    expect(server.canUndoToTurnStart(next)).toBe(false);
    botMove();
    expect(server.canUndo(next)).toBe(true);
    expect(server.canUndoToTurnStart(next)).toBe(true);

    // A reset after that move leaves nothing to go back to.
    engine.resetPlayerTimeAfterSkip(staller, { resetMs: 30_000, previousTimeoutCount: 1 });
    botMove();
    expect(server.canUndoToTurnStart(next)).toBe(false);
  });

  it("waits for negative-time grace before a reserve drop", () => {
    const now = 1_700_000_000_000;
    const state = {
      ctx: {
        _stateID: 7,
        time: {
          mode: "dynamic",
          running: true,
          activePlayerID: "p2",
          startedAtMs: now,
          players: {
            p2: {
              reserveMsRemaining: 0,
              timeoutCount: 0,
              isInNegativeTime: true,
            },
          },
          config: { graceMs: 15_000, resetTimeOnSkipMs: 45_000, maxDecisionTimeMs: 180_000 },
        },
      },
    };
    const engine = new LorcanaServerEngine({
      getState: () => state,
    } as unknown as LorcanaServer);

    expect(
      engine.evaluateOpponentTimeout({
        requesterPlayerId: "p1",
        opponentPlayerId: "p2",
        nowMs: now + 14_999,
      }).drop,
    ).toMatchObject({
      allowed: false,
      reason: "timeout_grace_pending",
      remainingMs: 1,
    });
    expect(
      engine.evaluateOpponentTimeout({
        requesterPlayerId: "p1",
        opponentPlayerId: "p2",
        nowMs: now + 15_000,
      }).drop.allowed,
    ).toBe(true);
  });

  it("keeps the second offense on the bot path while the opponent has priority", () => {
    const state = timedState("p2", 1);
    const engine = new LorcanaServerEngine({
      getState: () => state,
    } as unknown as LorcanaServer);

    expect(
      engine.evaluateOpponentTimeout({
        requesterPlayerId: "p1",
        opponentPlayerId: "p2",
        nowMs: Date.now(),
      }),
    ).toMatchObject({
      skip: {
        allowed: true,
        timeout: "second",
        stallerPlayerId: "p2",
        timeoutCount: 1,
        forceDrop: false,
        resetTimeOnSkipMs: 45_000,
      },
      drop: { allowed: true, reason: "timeout_allowed" },
    });
  });
});
