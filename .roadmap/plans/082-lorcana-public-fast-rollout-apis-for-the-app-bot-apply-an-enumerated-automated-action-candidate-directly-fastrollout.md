---
id: 82
title: Lorcana: public fast-rollout APIs for the app bot (apply an enumerated automated-action candidate directly; fastRollout with a cheap seeded policy) — app plan #1266 step 4
type: feature
version: 0.1.1
status: done
created: 2026-12-11
---

# Plan 82: Lorcana: public fast-rollout APIs for the app bot (apply an enumerated automated-action candidate directly; fastRollout with a cheap seeded policy) — app plan #1266 step 4
> Type: feature · Target: v0.1.1

## 🎯 Target Scope & Boundaries
- **Core objective:** App plan #1266 step 4 (handoff `/Users/jp/Desktop/Dev/handoff-2026-12-10-v110/TCG-ENGINES-1266-HANDOFF.md`). Add two public, typed APIs on `LorcanaServer`: (1) apply one already-enumerated automated-action candidate directly, without re-running the planner or deck profiling; (2) `fastRollout({ seed, maxTurns | maxSteps, policy })` that plays a position forward with a cheap seeded policy using (1) and skips per-step deck profiling. Targets from the app: apply ~0.5-2 ms; 10 seeded five-turn goldfish games <= 2.5 s on one core.
- **Out of scope:** any rules behaviour change; changing the default bot strategy or the existing `takeAutomatedActionForCurrentActor` path; the app's worker wiring.
- **Base:** `78dab91a` (the app pin and stack), not upstream main: the handoff requires keeping the 17 stacked fixes. Recorded as a ruling. Branch `feat/lorcana-fast-rollout`.

## 🏗️ Architectural Blueprint
- **Files:** `lorcana-engine/src/lorcana-server.ts` (new public methods), `automation/planner.ts` (opt-in option to skip deck profiling and strategy scoring; default unchanged), new `automation/fast-rollout.ts` (policy types, seeded RNG), exports from `src/index.ts`, tests beside them.
- **Downstream impact:** the app's goldfish worker and engine-search bench; public exports the app imports (high-risk: public contract).

## ✅ Acceptance
- **Passes when:** applying a candidate taken from `enumerateAutomatedActionsForCurrentActor` produces the same state as `takeAutomatedActionForCurrentActor` choosing that candidate, over a seeded multi-turn game (test)
  > accepted: 2026-12-11 fast-rollout.test.ts "reaches the same state as takeAutomatedActionForCurrentActor, step by step": pass (hp)
- **Passes when:** `fastRollout` is deterministic per seed (same final state twice) and stops at maxTurns / maxSteps / game end with a typed result (test)
  > accepted: 2026-12-11 fast-rollout.test.ts determinism + limits + game-end tests pass; real-card bench deterministic true for random and first
- **Passes when:** the rollout result carries no hidden-zone card identities (test)
  > accepted: 2026-12-11 fast-rollout.test.ts "returns a summary with no card identities": pass
- **Passes when:** the existing automated-action tests, the full engine suite and the card suite on hp show no new failure against the 78dab91a baseline (cards 7 env-only, engine 1), and check-types is clean
  > accepted: 2026-12-11 hp: engine 1399 pass / 1 fail (#241 seat test, baseline), cards 10798 / 7 (generate-legacy-card-map env-only, baseline), engine tsc --noEmit 0 errors
- **Passes when:** a benchmark on hp reports apply-candidate time and 10 seeded five-turn rollouts time
  > accepted: 2026-12-11 hp zz-rollout-bench --cpus 1: apply p50 6.42ms p90 43.17ms (target 0.5-2ms not met, documented); 10 games to T5 1.13s random / 1.26s first; 50 games 6.04s / 5.60s
- **Fails if:** default bot behaviour or any rules outcome changes

## 🚶 Step-by-Step Checklist
- [x] Step 1: Measure where per-step time goes on hp (enumerate, deck profiling, strategy scoring, execute) -> target: ruling with numbers
  > evidence: hp bare restored server, --cpus 1: take p50 13.85ms, enumerate 4.36, deck meta 0.59, execFirst 11.17; CPU profile shows move execution (registry/card-derived rebuilds, mutative, debug summary) dominates, not planning (2026-12-11)
- [x] Step 2: Implement the apply API and the opt-in fast enumeration with tests -> target: lorcana-server.ts, planner.ts
  > evidence: branch feat/lorcana-fast-rollout 7c66366eb: fast-rollout.test.ts 8 pass incl. slow-path equality over 120 steps and stale-candidate no-op (2026-12-11)
- [x] Step 3: Implement fastRollout with seeded policies and tests -> target: automation/fast-rollout.ts
  > evidence: fastRollout determinism (mock + real cards 10 games, both policies), limits, hidden-info key set: pass (2026-12-11)
- [x] Step 4: Full engine + card suites and check-types on hp; benchmark -> target: suite run
  > evidence: hp: engine 1399 pass/1 fail (#241 baseline), cards 10798/7 (env-only baseline), tsc 0; bench 10 games T..5 1.13s, 50 games 6.04s, apply p50 6.42ms (2026-12-11)
- [x] Step 5: Push the branch to the fork and write the app handoff with the full SHA -> target: `.roadmap/notes/`
  > evidence: pushed origin feat/lorcana-fast-rollout 7c66366ebad97a81338194917670a0b1eb25cf29; handoff .roadmap/notes/2026-12-11-feat-82-app-1266-return-handoff.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, owner):** Build on 78dab91a (the app pin), not upstream main, per the app handoff for #1266: the stack carries the 17 fixes the app depends on. Owner said go ahead on 2026-12-11.
