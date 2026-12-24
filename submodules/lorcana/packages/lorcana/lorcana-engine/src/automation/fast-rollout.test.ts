import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "../testing";
import { computeAutomatedActionStateFingerprint } from "./decision-trace";
import type { PlayerId } from "#core";
import { createFastRolloutRandom, runFastRollout, type FastRolloutHost } from "./fast-rollout";

const CARD_ID_PREFIX = "fast-rollout-card";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `${CARD_ID_PREFIX}-${index}`,
    name: `Rollout Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);

function deckFor(offset: number) {
  return Array.from({ length: 40 }, (_, index) => ROSTER[(index * 3 + offset) % ROSTER.length]!);
}

function createGame(seed: string) {
  const one = deckFor(0);
  const two = deckFor(5);
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: one.slice(0, 7), deck: one.slice(7) },
    { hand: two.slice(0, 7), deck: two.slice(7) },
    { seed },
  );
}

/** State fingerprint without the per-match ids (match, game, ruleset), which embed a timestamp. */
function fingerprint(engine: LorcanaMultiplayerTestEngine): string {
  const state = engine.asServer().getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, matchID: "", gameID: "", rulesetHash: "" },
  } as typeof state);
}

describe("executeAutomatedActionCandidateForCurrentActor", () => {
  it("reaches the same state as takeAutomatedActionForCurrentActor, step by step", () => {
    const slow = createGame("fast-path-equality");
    const fast = createGame("fast-path-equality");
    expect(fingerprint(fast)).toBe(fingerprint(slow));

    let applied = 0;
    for (let step = 0; step < 120 && !slow.asServer().hasGameEnded(); step += 1) {
      const enumeration = fast.asServer().enumerateAutomatedActionsForCurrentActor();
      const slowResult = slow.asServer().takeAutomatedActionForCurrentActor();
      const candidate = enumeration.candidates[0];
      if (candidate && slowResult.executionAttempts.length === 1) {
        const result = fast.asServer().executeAutomatedActionCandidateForCurrentActor(candidate);
        expect(result.success).toBe(true);
        expect(slowResult.selectedCandidate).toEqual(candidate);
        applied += 1;
      } else {
        // Retries or fallbacks: let the fast side take the same planner path.
        fast.asServer().takeAutomatedActionForCurrentActor();
      }
      expect(fingerprint(fast)).toBe(fingerprint(slow));
    }
    expect(applied).toBeGreaterThan(20);
  });

  it("rejects a stale candidate without changing state", () => {
    const engine = createGame("stale-candidate");
    const server = engine.asServer();
    const candidate = server
      .enumerateAutomatedActionsForCurrentActor()
      .candidates.find((entry) => entry.family === "putCardIntoInkwell");
    expect(candidate).toBeDefined();
    expect(server.executeAutomatedActionCandidateForCurrentActor(candidate!).success).toBe(true);

    const before = fingerprint(engine);
    const again = server.executeAutomatedActionCandidateForCurrentActor(candidate!);
    expect(again.success).toBe(false);
    expect(fingerprint(engine)).toBe(before);
  });
});

describe("enumeration ordering", () => {
  it("returns the same candidate set with ordering enumeration as with the strategy", () => {
    const engine = createGame("ordering");
    const server = engine.asServer();
    for (let step = 0; step < 30 && !server.hasGameEnded(); step += 1) {
      const strategy = server.enumerateAutomatedActionsForCurrentActor();
      const plain = server.enumerateAutomatedActionsForCurrentActor({ ordering: "enumeration" });
      const keys = (list: readonly unknown[]) => list.map((entry) => JSON.stringify(entry)).sort();
      expect(keys(plain.candidates)).toEqual(keys(strategy.candidates));
      server.takeAutomatedActionForCurrentActor();
    }
  });
});

describe("fastRollout", () => {
  it("is deterministic per seed", () => {
    const first = createGame("rollout-determinism");
    const second = createGame("rollout-determinism");
    const a = first.asServer().fastRollout({ seed: 42, maxTurns: 6 });
    const b = second.asServer().fastRollout({ seed: 42, maxTurns: 6 });
    expect(a).toEqual(b);
    expect(fingerprint(first)).toBe(fingerprint(second));
    expect(a.steps).toBeGreaterThan(0);
    expect(["max-turns", "game-ended"]).toContain(a.stopReason);
  });

  it("stops at the turn limit and at the step limit", () => {
    const byTurns = createGame("rollout-limits").asServer().fastRollout({
      seed: 1,
      maxTurns: 3,
    });
    expect(byTurns.stopReason).toBe("max-turns");
    expect(byTurns.endTurn).toBe(byTurns.startTurn + 3);

    const bySteps = createGame("rollout-limits").asServer().fastRollout({
      seed: 1,
      maxSteps: 5,
    });
    expect(bySteps.stopReason).toBe("max-steps");
    expect(bySteps.steps).toBe(5);
  });

  it("plays a game to the end with the first and custom policies", () => {
    const first = createGame("rollout-first")
      .asServer()
      .fastRollout({
        seed: 0,
        policy: { kind: "first" },
      });
    expect(first.stopReason).toBe("game-ended");
    expect(first.winner).toBeDefined();

    const custom = createGame("rollout-custom")
      .asServer()
      .fastRollout({
        seed: 0,
        maxTurns: 4,
        policy: {
          kind: "custom",
          choose: ({ candidates }) =>
            candidates.findIndex((candidate) => candidate.family === "quest"),
        },
      });
    // Questing only, never inking or playing: nothing reaches play, so every turn passes.
    expect(custom.steps).toBe(custom.passes);
  });

  it("counts a player's actions per turn even when the other player acts in between", () => {
    const actors = ["one", "two"] as unknown as PlayerId[];
    let executed = 0;
    let passed = 0;
    const host: FastRolloutHost = {
      enumerate: () =>
        ({ candidates: [{ family: "quest" }] }) as unknown as ReturnType<
          FastRolloutHost["enumerate"]
        >,
      execute: () => {
        executed += 1;
        return { success: true } as ReturnType<FastRolloutHost["execute"]>;
      },
      getCurrentActorId: () => actors[executed % 2],
      getLore: () => ({}),
      getTurnNumber: () => 1,
      getWinner: () => undefined,
      hasGameEnded: () => passed > 0,
      passTurn: () => {
        passed += 1;
        return { success: true } as ReturnType<FastRolloutHost["passTurn"]>;
      },
    };
    runFastRollout(host, { seed: 1, maxActionsPerTurn: 3, maxSteps: 50 });
    expect(executed).toBe(6);
    expect(passed).toBe(1);
  });

  it("returns a summary with no card identities", () => {
    const result = createGame("rollout-hidden").asServer().fastRollout({ seed: 9, maxTurns: 4 });
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain(CARD_ID_PREFIX);
    expect(Object.keys(result).sort()).toEqual(
      ["endTurn", "failedExecutions", "lore", "passes", "startTurn", "steps", "stopReason"]
        .concat(result.winner ? ["winner"] : [])
        .sort(),
    );
  });

  it("seeds its random generator deterministically", () => {
    const a = createFastRolloutRandom("x");
    const b = createFastRolloutRandom("x");
    const c = createFastRolloutRandom("y");
    const seqA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(seqA);
    expect([c(), c(), c()]).not.toEqual(seqA);
    for (const value of seqA) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
