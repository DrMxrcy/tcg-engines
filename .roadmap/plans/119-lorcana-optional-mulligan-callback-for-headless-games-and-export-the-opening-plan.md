---
id: 119
title: Lorcana: optional mulligan callback for headless games, and export the opening plan
type: feature
version: 0.4.0
status: done
created: 2026-12-19
---

# Plan 119: Lorcana: optional mulligan callback for headless games, and export the opening plan
> Type: feature · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** App ask 3: the app's goldfish and simulator always keep seven (app `goldfish-rollout.ts:270`, `simulator.ts:544`). Add an optional `mulligan(hand, deck, onPlay) => cardsToPutBack` to `FastRolloutOptions` (`fast-rollout.ts:48`) and the headless match template; when given, it answers the mulligan decision instead of the rollout policy; absent, behavior is unchanged. Export `getAutomatedActionOpeningPlan` (`deck-profile.ts:1574`) and its `DeckAwareOpeningPlan` type (minimum inkables, maximum uninkables, late cards) for each ink pair. Feeds #1432.
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/fast-rollout.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/headless-match.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/index.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/index.ts, tests beside them
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** a test where the callback puts back named cards shows exactly those cards go to the bottom and the same number are drawn, for the player on the play and on the draw
  > accepted: 2026-12-19 test "puts back exactly the named cards for both players" x2 (each seat on the play): put-back cards leave hand into deck, kept stay, same count drawn, onPlay flag right; deck is reshuffled after (BUG-39), so bottom position itself is not observable
- **Passes when:** without the callback, a seeded rollout gives the same result as before the change
  > accepted: 2026-12-19 pinned rollout results for seed pin-119 (random and first policies) recorded on 3aaba0853 match after the change
- **Passes when:** `getAutomatedActionOpeningPlan` and its type are importable from the package root
  > accepted: 2026-12-19 test imports getAutomatedActionOpeningPlan, DECK_AWARE_COLOR_PAIR_IDS, DeckAwareOpeningPlan from ../index (package root)
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
  > accepted: 2026-12-19 fivem suites at ink/app a02520714: engine 1664 pass / 1 fail (normal match admission, baseline), cards 11438 / 7 (generate-legacy-card-map x7, baseline): no new failure; pushed origin ink/app a02520714
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests: callback honored for both players; no-callback rollout unchanged; opening plan export -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation
  > evidence: fast-rollout-mulligan.test.ts on fivem: 7 pass 0 fail (named put-back for both players with P1 and P2 on the play, keep-all, bad id refused, runGame forwards, pinned no-callback rollouts recorded at 3aaba0853, opening plan from package root); self-review only (2026-12-19)
- [x] Step 2: Implement the callback and the exports -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/fast-rollout.ts
  > evidence: fast-rollout.ts mulligan option + FastRolloutHost.getMulliganView (optional), lorcana-server.ts view, index.ts exports; check-types clean; ink/app a02520714 (2026-12-19)
- [x] Step 3: Suites against the baseline; hand the SHA to the app -> target: test box
  > evidence: fivem suites at ink/app a02520714: engine 1664 pass / 1 fail (normal match admission, baseline), cards 11438 / 7 (generate-legacy-card-map x7, baseline): no new failure; pushed origin ink/app a02520714 (2026-12-19)

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.
