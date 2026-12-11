---
id: 82
title: Lorcana: public fast-rollout APIs for the app bot (apply an enumerated automated-action candidate directly; fastRollout with a cheap seeded policy) — app plan #1266 step 4
type: feature
version: 0.1.1
status: planned
created: 2026-12-11
claim_stage: fixing
claim_note: #1266 fast rollout
claim_branch: feat/lorcana-fast-rollout
claim_updated: 2026-12-11
claim_owner: DrMxrcy
claim_refreshed: 2026-12-11T20:12:23Z
claim_token: 9a4e670b0625ff9f
claim_rev: 6de59de1c203827edc1bc6faa1bc6184cd126a5f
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
- **Passes when:** `fastRollout` is deterministic per seed (same final state twice) and stops at maxTurns / maxSteps / game end with a typed result (test)
- **Passes when:** the rollout result carries no hidden-zone card identities (test)
- **Passes when:** the existing automated-action tests, the full engine suite and the card suite on hp show no new failure against the 78dab91a baseline (cards 7 env-only, engine 1), and check-types is clean
- **Passes when:** a benchmark on hp reports apply-candidate time and 10 seeded five-turn rollouts time
- **Fails if:** default bot behaviour or any rules outcome changes

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Measure where per-step time goes on hp (enumerate, deck profiling, strategy scoring, execute) -> target: ruling with numbers
- [ ] Step 2: Implement the apply API and the opt-in fast enumeration with tests -> target: lorcana-server.ts, planner.ts
- [ ] Step 3: Implement fastRollout with seeded policies and tests -> target: automation/fast-rollout.ts
- [ ] Step 4: Full engine + card suites and check-types on hp; benchmark -> target: suite run
- [ ] Step 5: Push the branch to the fork and write the app handoff with the full SHA -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-11, owner):** Build on 78dab91a (the app pin), not upstream main, per the app handoff for #1266: the stack carries the 17 fixes the app depends on. Owner said go ahead on 2026-12-11.
