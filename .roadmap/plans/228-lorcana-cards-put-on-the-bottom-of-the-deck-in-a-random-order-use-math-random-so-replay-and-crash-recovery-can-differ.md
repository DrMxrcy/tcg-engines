---
id: 228
title: Lorcana: cards put on the bottom of the deck in a random order use Math.random, so replay and crash recovery can differ (Come Out and Fight)
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 228: Lorcana: cards put on the bottom of the deck in a random order use Math.random, so replay and crash recovery can differ (Come Out and Fight)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The deck order is not derived from the match seed. Traced, not run.
- **Expected:** The same seed and moves always give the same deck.
- **Repro steps:** Replay a game in which two or more cards under a card go to the deck bottom.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/move-cards-from-under-effect.ts:29
- **Why:** A local shuffle uses Math.random. The app rebuilds games by replaying moves.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** another Math.random remains in a rules path.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Use ctx.framework.random.shuffle.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
