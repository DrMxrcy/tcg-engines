---
id: 228
title: Lorcana: cards put on the bottom of the deck in a random order use Math.random, so replay and crash recovery can differ (Come Out and Fight)
type: bug
version: 0.8.2
status: done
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
  > accepted: 2026-12-23 062-come-out-and-fight-random-order.test.ts: the same match seed gives the same order
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 the same-seed test fails; at 96f4c1640 it passes
- **Fails if:** another Math.random remains in a rules path.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduced: the same-seed test fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Use ctx.framework.random.shuffle.
  > evidence: 96f4c1640: ctx.framework.random.shuffle, and zone operations without a random source draw from the match seed. The seed in filtered views, noted by the commit security review, is BUG-253 (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)
