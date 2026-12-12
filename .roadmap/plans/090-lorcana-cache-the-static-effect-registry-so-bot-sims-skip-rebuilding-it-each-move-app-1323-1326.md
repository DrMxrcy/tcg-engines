---
id: 90
title: Lorcana: cache the static-effect registry so bot sims skip rebuilding it each move (app #1323, #1326)
type: feature
version: 0.1.2
status: planned
created: 2026-12-12
---

# Plan 90: Lorcana: cache the static-effect registry so bot sims skip rebuilding it each move (app #1323, #1326)
> Type: feature · Target: v0.1.2

## 🎯 Target Scope & Boundaries
- **Core objective:** Bot-vs-bot simulations (app #1323 nightly sim corpus, #1326 chat gauntlet) spend about 15-20% of per-move time rebuilding the static-effect registry (`buildStaticEffectRegistry`) from scratch (FEAT-88 profile on hp, 2026-12-12). Reuse the registry while nothing it depends on has changed, so a full bot game runs measurably faster, with game behaviour exactly unchanged.
- **Out of scope:** any rules change; changing what the registry contains; other hot spots (judge projection, planner scoring) unless the profile shows they are part of the same rebuild; the app; anything upstream.

## 🏗️ Architectural Blueprint
- **Files to modify:** the registry builder and its callers under `submodules/lorcana/packages/lorcana/lorcana-engine/src/` (`rules/effect-registry.ts`, `runtime-moves/rules/move-registry-cache.ts`, `runtime-moves/rules/static-ability-utils.ts`; exact files settled in step 1).
- **Design constraint:** the cache key must cover everything the registry reads (cards in play and their zones/controllers/stack, granted and temporary effects, durations, turn and phase where a static depends on them). Prefer an existing version counter (for example `staticEffectsVersion`, see CHORE-75) only if step 1 proves every input bumps it; otherwise key on a cheap structural fingerprint. A stale cache is a rules bug, so correctness wins over speed.
- **Schema/interface changes:** none public. Internal only.
- **Downstream impact:** the app's bot sims and every server game get faster; game outcomes identical.

## ✅ Acceptance
- **Passes when:** a seeded 1,200-game fuzz run on ink/app plus the cache plays every game exactly like ink/app 52dec9483 (identical per-seed report lines), and the audit repro suite shows 0 regression
- **Passes when:** the full card and engine suites and check-types on hp show no new failure against ink/app 52dec9483 (engine 1504/1, cards 10966/7)
- **Passes when:** a benchmark on hp (--cpus 1, same seeds, n >= 30) shows a full bot game and a 50-rollout goldfish sim at least 10% faster at p50 than 52dec9483, recorded in a ruling
- **Fails if:** any per-seed fuzz line differs, any public export changes shape, or the cache can serve a registry built for a different state (a test must show a change to each input invalidates it)

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Profile on hp: where the registry is rebuilt, what it reads, which version counter (if any) covers every input; record the design as a ruling -> target: ruling on this item
- [ ] Step 2: Implement the cache with invalidation tests (one per input) on `feat/lorcana-static-effect-cache` cut from ink/app; focused tests and check-types -> target: engine files
- [ ] Step 3: Equivalence and speed gate on hp: full suites, audit repro, 1,200-game fuzz identical per seed, benchmark -> target: suite run, ruling
- [ ] Step 4: Fast-forward ink/app, push, and write the app handoff with the new SHA and the measured gain -> target: `.roadmap/notes/`
