import { describe, expect, it } from "bun:test";
import type { MatchState } from "@tcg/lorcana-engine";
import type { CardsMaps } from "@tcg/shared/game-adapter";
import type { DispatchContext } from "@tcg/shared/game-engine";
import { lorcanaServerAdapter } from "./adapter";
import {
  lorcanaCreateServerEngine,
  type LorcanaServerEngineCreateInput,
} from "./lorcana-engine-lifecycle";
import type { LorcanaServerEngine } from "./lorcana-server-engine";

// CR 9.2.3 (a player who loses leaves the game) and 1.8.1.3 (the last player
// remaining wins): a clock or disconnect forfeit through the adapter names the
// losing seat, which leaves a 3-4 player game while the others play on.

const CONTEXT = { gameId: "forfeit-seats", sourceAuthority: "server" } as DispatchContext;

function cardsMapsFor(seats: readonly string[]): CardsMaps {
  // Bashful - Hopeless Romantic (set 002, short id "0Tb"), a plain 60-card deck per seat.
  return lorcanaServerAdapter.buildCardInstances(
    seats.map((owner) => ({ owner, deck: [{ cardId: "0Tb", qty: 60 }] })),
  );
}

async function createEngine(seats: readonly string[]): Promise<LorcanaServerEngine> {
  const input = {
    gameSlug: "lorcana",
    seed: "forfeit-seats-seed",
    player1Id: seats[0]!,
    player2Id: seats[1]!,
    ...(seats.length > 2 ? { playerIds: seats } : {}),
    cardsMaps: cardsMapsFor(seats),
    timeControl: { mode: "chess", initialReserveMs: 600_000 },
  } as LorcanaServerEngineCreateInput;
  return (await lorcanaCreateServerEngine(input)) as LorcanaServerEngine;
}

function removedPlayers(engine: LorcanaServerEngine): readonly string[] {
  const G = (engine.getState() as MatchState).G as { removedPlayers?: readonly string[] };
  return G.removedPlayers ?? [];
}

describe("LorcanaServerEngine.forfeit with a losing seat", () => {
  it("removes the forfeiting seat from a 3-player match and the last player wins", async () => {
    const engine = await createEngine(["p1", "p2", "p3"]);

    const first = engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p1" });
    expect(first.success).toBe(true);
    expect(engine.hasGameEnded()).toBe(false);
    expect(removedPlayers(engine)).toEqual(["p1"]);

    const second = engine.forfeit("p3", "disconnect", CONTEXT, { loserId: "p2" });
    expect(second.success).toBe(true);
    expect(engine.hasGameEnded()).toBe(true);
    expect(engine.getGameEndResult()?.winnerId).toBe("p3");
  });

  it("removes one seat at a time from a 4-player match", async () => {
    const engine = await createEngine(["p1", "p2", "p3", "p4"]);

    expect(engine.forfeit("p1", "loss-on-time", CONTEXT, { loserId: "p3" }).success).toBe(true);
    expect(engine.hasGameEnded()).toBe(false);
    expect(removedPlayers(engine)).toEqual(["p3"]);

    expect(engine.forfeit("p1", "disconnect", CONTEXT, { loserId: "p4" }).success).toBe(true);
    expect(engine.hasGameEnded()).toBe(false);
    expect(removedPlayers(engine)).toEqual(["p3", "p4"]);

    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p1" }).success).toBe(true);
    expect(engine.hasGameEnded()).toBe(true);
    expect(engine.getGameEndResult()?.winnerId).toBe("p2");
  });

  it("keeps the 2-player forfeit: the winner wins and the game ends", async () => {
    const engine = await createEngine(["p1", "p2"]);

    expect(engine.forfeit("p2", "disconnect", CONTEXT).success).toBe(true);
    expect(engine.hasGameEnded()).toBe(true);
    expect(engine.getGameEndResult()?.winnerId).toBe("p2");
  });

  it("ends a 2-player match for the winner when the loser is named", async () => {
    const engine = await createEngine(["p1", "p2"]);

    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p1" }).success).toBe(true);
    expect(engine.hasGameEnded()).toBe(true);
    expect(engine.getGameEndResult()?.winnerId).toBe("p2");
  });
});

describe("LorcanaServerEngine.forfeit rejects an invalid losing seat", () => {
  // The running chess clock settles on any command, rejected or not, so the
  // snapshot leaves out ctx.time: the game state and its version must not move.
  function snapshot(engine: LorcanaServerEngine) {
    const { G, ctx } = engine.getState() as MatchState;
    const { time: _time, ...rest } = ctx as unknown as Record<string, unknown>;
    return { stateID: engine.getStateID(), G: JSON.stringify(G), ctx: JSON.stringify(rest) };
  }

  it("rejects a loser who is also the winner", async () => {
    const engine = await createEngine(["p1", "p2", "p3"]);
    const before = snapshot(engine);
    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p2" }).success).toBe(false);
    expect(snapshot(engine)).toEqual(before);
    expect(engine.hasGameEnded()).toBe(false);
  });

  it("rejects a loser who is not seated", async () => {
    const engine = await createEngine(["p1", "p2", "p3"]);
    const before = snapshot(engine);
    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p9" }).success).toBe(false);
    expect(snapshot(engine)).toEqual(before);
    expect(engine.hasGameEnded()).toBe(false);
  });

  it("rejects a loser who already left the game", async () => {
    const engine = await createEngine(["p1", "p2", "p3", "p4"]);
    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p1" }).success).toBe(true);
    const before = snapshot(engine);
    expect(engine.forfeit("p3", "disconnect", CONTEXT, { loserId: "p1" }).success).toBe(false);
    expect(snapshot(engine)).toEqual(before);
    expect(removedPlayers(engine)).toEqual(["p1"]);
  });

  it("rejects a winner who already left the game", async () => {
    const engine = await createEngine(["p1", "p2", "p3", "p4"]);
    expect(engine.forfeit("p2", "loss-on-time", CONTEXT, { loserId: "p1" }).success).toBe(true);
    const before = snapshot(engine);
    expect(engine.forfeit("p1", "disconnect", CONTEXT, { loserId: "p3" }).success).toBe(false);
    expect(snapshot(engine)).toEqual(before);
    expect(removedPlayers(engine)).toEqual(["p1"]);
  });
});
