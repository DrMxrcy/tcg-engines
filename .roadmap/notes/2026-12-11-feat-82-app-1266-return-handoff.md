# tcg-engines → project-ink: #1266 fast rollout APIs (return handoff)

Date: 2026-12-11. From the engine roadmap item FEAT-82 (tcg-engines `ink/roadmap`).

## Pin candidate

- **Full SHA: `7c66366ebad97a81338194917670a0b1eb25cf29`**
- Fork branch: `DrMxrcy/tcg-engines` `feat/lorcana-fast-rollout` (one commit on top of the app pin `78dab91a02398db35719367fadba5c2b8c653c12`, so the 17 #1084 fixes stay).
- No pull request, nothing sent upstream.
- Move the pin through RULES.md "Moving the pin" as usual; nothing here touched the app repo or its `tcg-engines/` checkout.

## API (exported from `@tcg/lorcana-engine`)

```ts
// LorcanaServer
executeAutomatedActionCandidateForCurrentActor(
  candidate: AutomatedActionCandidate,
  options?: { actorId?: PlayerId },
): CommandResult;

fastRollout(options: FastRolloutOptions): FastRolloutResult;

enumerateAutomatedActionsForCurrentActor({
  ordering?: "strategy" | "enumeration", // new; default "strategy" (unchanged behaviour)
  searchCaps?, strategy?, traceSink?,
});

interface FastRolloutOptions {
  seed: number | string;
  maxTurns?: number;        // turns starting from the current one
  untilTurn?: number;       // or: play through turn N
  maxSteps?: number;        // default 5000
  maxActionsPerTurn?: number; // default 60, guards free-move loops (BUG-73/76)
  policy?: { kind: "random" } | { kind: "first" }
         | { kind: "strategy"; strategy? }
         | { kind: "custom"; choose(ctx) => candidate | index | "pass" | undefined };
  searchCaps?;
}
interface FastRolloutResult {
  stopReason: "game-ended" | "max-turns" | "max-steps" | "blocked" | "no-actor";
  steps: number; passes: number; failedExecutions: number;
  startTurn: number; endTurn: number; winner?: PlayerId;
  lore: Record<string, number>;
}
export function createFastRolloutRandom(seed): () => number;
```

Also exported as types: `AutomatedActionCandidate`, `AutomatedActionEnumerationOptions`, `AutomatedActionEnumerationResult`, `FastRolloutDecisionContext`, `FastRolloutPolicy`, `FastRolloutStopReason`.

**Naming note:** the handoff asked for `executeAutomatedActionCandidate(candidate)`. That name is already a *protected* base method with a different signature `(actorId, candidate, options)`, so the public one is `executeAutomatedActionCandidateForCurrentActor`, matching `enumerate…/takeAutomatedActionForCurrentActor`.

**Usage notes:**
- `fastRollout` mutates the server it runs on: run it on a restored or determinized copy (`loadLorcanaServerAuthoritativeState`).
- Pass candidates from `enumerate…` on the same state. A stale candidate returns `success: false` and changes nothing.
- `ordering: "enumeration"` returns the same candidate set as the strategy path (tested), in family order, without deck profiling.
- The rollout result carries no card ids (tested). Hidden-information safety of the *position* you hand in is the app's determinization, as before.

## Measurements (hp, docker `--cpus 1`, real cards, games restored from snapshots, T1..T5)

| What | Before (78dab91a) | After (7c66366eb) | Target |
|---|---|---|---|
| Apply one candidate, p50 / p90 | 11.17 / 41.98 ms | 6.42 / 43.17 ms | 0.5–2 ms (**not met**) |
| takeAutomatedAction, p50 | 13.85 ms | 10.22 ms | — |
| Enumerate, p50 | 4.36 ms | 3.97 ms (strategy order) | — |
| 10 seeded games to end of T5, fastRollout | — | 1.13 s random / 1.26 s first | ≤ 2.5 s ✅ |
| 50-game gauntlet to end of T5 | — | 6.04 s random / 5.60 s first | < 8 s ✅ |
| 10 games, slow takeAutomatedAction loop | — | 1.47 s | — |
| Deterministic per seed (real cards, 10 games, both policies) | — | identical results | ✅ |

**Why one apply is still ~6 ms:** planning is not the bottleneck. Applying the move is: static-effect registry and card-derived rebuilds, mutative, trigger collection, and the turn transition on `passTurn` (the p90 tail). Getting to 0.5–2 ms needs engine-core caching work (static registry reuse across moves, a cheaper card view). It would touch shared rules paths, so it is not in this behaviour-neutral change. That can be a follow-up item if the app needs it; the game-level targets are already met.

## No rules change: evidence

- Engine-side changes are behaviour-neutral: lazy registry build on a projection cache miss, the debug-only post-move summary skipped when debug logging is off, and a lazy planner board snapshot on the new path only.
- Slow-path equality test: over 120 steps, applying `enumerate().candidates[0]` matches `takeAutomatedActionForCurrentActor` state fingerprint at every step.
- Suites on hp versus the 78dab91a baseline:
  - engine: **1,399 pass / 1 fail**, up from 1,391 / 1 (+8 new tests). The one failure is the known #241 seat test, "normal match admission rejects additional seats…".
  - cards: **10,798 pass / 7 fail**, the same 7 environment-only `generate-legacy-card-map` failures as before.
  - check-types (engine `tsc --noEmit`): 0 errors.
- Tests: `lorcana-engine/src/automation/fast-rollout.test.ts` (8 tests).

## Audit regression gate (CHORE-38), run 2026-12-11 on `7c66366eb`

- Repro: 240 tests, 144 pass, 93 known-fail, 0 fixed, **0 regression**, 3 ignored. This is identical to `78dab91a0`.
- Fuzz: 1,200 seeded bot games (seeds 2000–3199). **1,200 / 1,200 played out the same as at `78dab91a0`** (same end, winner, turns and action count). GATE: PASS.
  - Ends: 1,142 winners, 52 concessions, 6 action-limit games. These are the known bot bugs BUG-72/73/76/77.
  - 23 games show snapshot-divergence, the same seeds as at the baseline.

Together these support "no rules change": the bot plays every seeded game exactly as before.

## Known caveats

- In 1 of 50 random rollouts the rollout stopped `blocked`: a pending choice where no candidate executes and passing is refused. This is the known BUG-72/77 class (bot no-candidate choices). The rollout returns `blocked` and does not concede, unlike `takeAutomatedAction`.
- `maxActionsPerTurn` (default 60) makes the rollout pass in free-move loops (BUG-73 location ping-pong, BUG-76 Desperate Plan). Those bugs are still open in the engine.
