---
id: 171
title: Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 171: Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the second damage happens even if the first was prevented. Existing test 002/actions/130-teeth-and-ambitions.test.ts:31 asserts the opposite; the fix changes that test. Related to Beast - Selfless Protector (same card in its ruling). (found in CHORE-121)
- **Expected:** Teeth and Ambitions deals the second 2 damage even when Resist reduces the first to 0 (FAQ 2, Azurite Sea notes).
- **Repro steps:** Chosen character of yours has Resist +2; play Teeth and Ambitions.

## 🩺 Root Cause
- **Culprit:** the card's conditional if-you-do after the first deal-damage
- **Why:** deal-damage counts as done only when damage was dealt; a "to" cost is paid regardless

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Resist reduces the first damage to 0 and the second is still dealt
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 7 pass 1 skip (BUG-168 skip)
- **Fails if:** John Silver - Ferocious Friend (if-you-do needing real damage) changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: flipped test before: Expected 2 Received 0; ink/app f4939124f (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: card effect: has-character-count condition wrapping both damages (CR 6.1.5.1, FAQ 2); card data only; lane executor; self-review. App note: effect shape changed (outer conditional wraps the sequence). Same bug on Scar/Hades filed as BUG-175 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f4939124f (batch: 139,167,171): engine 1678 pass / 1 fail (baseline); cards 11581 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
