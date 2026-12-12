---
id: 90
title: Lorcana: cache the static-effect registry so bot sims skip rebuilding it each move (app #1323, #1326)
type: feature
version: 0.1.2
status: active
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
- [x] Step 1: Profile on hp: where the registry is rebuilt, what it reads, which version counter (if any) covers every input; record the design as a ruling -> target: ruling on this item
  > evidence: executor profile on hp review3 (--cpus 1/2): registry 72% of bot game, 64% of goldfish; staticEffectsVersion misses inputs; two-layer design and prototype -25% / -49% p50 with identical hashes; ruling 2026-12-12 (2026-12-12)
- [x] Step 2: Implement the cache with invalidation tests (one per input) on `feat/lorcana-static-effect-cache` cut from ink/app; focused tests and check-types -> target: engine files
  > evidence: feat/lorcana-static-effect-cache 0cdcdfb1e + 0036b8df8: 13/13 cache tests; engine focused 479 pass / 1 baseline fail; whole engine suite with verify on 1517 pass / 1 baseline fail, no throws; tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL, both findings fixed in 0036b8df8 (2026-12-12)
- [ ] Step 3: Equivalence and speed gate on hp: full suites, audit repro, 1,200-game fuzz identical per seed, benchmark -> target: suite run, ruling
- [ ] Step 4: Fast-forward ink/app, push, and write the app handoff with the new SHA and the measured gain -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Step 1 (hp, 2026-12-12, ink/app 52dec9483): buildStaticEffectRegistry is about 72% of a full bot game and 64% of a goldfish rollout (not 15-20%): ~75 builds per bot move, ~41 per goldfish step. Main source (~44%): runtime-card-derived.ts:46-47, the card deriver (runtime-game/definition.ts:165) builds a whole registry per card projection miss; others: planner.ts:266/2348, project-board.ts:110/841, challenge-rules.ts:1199, six sites in lorcana-engine-base.ts, and misses of the single-slot version cache (state-scoped-value-cache.ts:145). Inputs: the whole G, status, priority, playerIds, cardIndex and cardMeta. staticEffectsVersion does NOT cover every input (G.lore, turnMetadata, turnsCompletedByPlayer, triggeredAbilities, pendingEffects, phase/step, priority holder, meta cardsUnder/stackParentId/playedViaShift/playedCostType/lastKnownStrength/publicFaceState change without a bump) and is not unique across undo/restore/replay. Design: (A) committed states: module WeakMap keyed on the G object, entry also checks zones.private, status, priority and playerIds identity; cache only states registered in a committed-state WeakSet (autoFreeze is off in production, so Object.isFrozen cannot be used). (B) inside a move: one registry per (state object, _stateID, staticEffectsVersion), the same key the card view cache already uses, or pass the move registry into the deriver. Never cache the synthetic challenge registry or gain-keyword buildFresh. Prototype: bot game p50 2,920 -> 2,180 ms (-25%), goldfish 50 rollouts p50 53.2 -> 27.0 s (-49%), identical per-seed result hashes; a cached-vs-fresh check found 0 divergences over 68,717 hits. Step 3 must run that cached-vs-fresh check during the 1,200-game fuzz.
- **Ruling (2026-12-12, agent):** Step 2 (0cdcdfb1e + 0036b8df8): committed-state WeakSet marked by MatchRuntime.commitState; rules/static-effect-registry-cache.ts Layer A (WeakMap on G, up to 4 entries, identity of zones.private, status, priority, playerIds, definitionsKey) and Layer B (mutative drafts: _stateID, staticEffectsVersion, definitionsKey plus a fingerprint of the inputs a move changes without a bump: lore, ink drops, lore to win, turnMetadata, completed turns, challengeState, status, priority holder, playerIds, zone sizes, index entry and meta of every card in play). Synthetic challenge registry and gain-keyword buildFresh never cached. LORCANA_STATIC_REGISTRY_VERIFY=1 rebuilds on every hit and throws on a difference. 13 tests (11 fail with a version-only or never-invalidated key; the Donald Duck - Pie-Slinger lore and Willie the Giant cards-under mid-move tests fail with the step-2 draft key). Verifier (sonnet) PARTIAL on 0cdcdfb1e: putCardUnder wrote a committed state in place (fixed: structuredClone) and the draft key missed non-bumping inputs (fixed: fingerprint). Not changed: getOrBuildMoveRegistry still keys on version and matchID (existing behaviour).
