---
id: 140
title: Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 140: Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by CHORE-75 card-test batch A review of 013 Hana's Inkcaster: definition amount: 2 (no up-to), printed text "up to 2", so the player cannot choose fewer. Also noted (cosmetic, for BUG-135): Eeyore ability name misspelt "HUNNYTACTICS"; Mirabel 012/142 wraps a non-"may" effect in optional (no outcome difference: up to 2).
- **Expected:** Hana's Inkcaster applies "up to 2" (player may choose fewer).
- **Repro steps:** Use the item: amount is fixed at 2.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/013/items Hana's Inkcaster amount: 2.
- **Why:** import used a flat amount.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 remove-damage amount { type: "up-to", value: 2 }; 18/18 pass incl. item-happy-paths. Known gap filed separately: activateAbility with targets cannot pass amount
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 3 new tests fail on flat amount 2 (Expected 2 Received 1; Expected 3 Received 1; Expected 1 Received 0); pass after on fivem
- **Fails if:** other up-to effects change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3 new tests fail on flat amount 2 (Expected 2 Received 1; Expected 3 Received 1; Expected 1 Received 0); ink/app 1963e4811 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: remove-damage amount { type: "up-to", value: 2 }; 18/18 pass incl. item-happy-paths. Known gap filed separately: activateAbility with targets cannot pass amount; ink/app 1963e4811 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 603293d04 (135+138+140+143 together): engine 1676 pass / 1 fail (baseline); cards 11563 pass / 7 fail (generate-legacy-card-map x7, baseline); lorcana-cards check-types 0 errors. Parallel executor lane in its own worktree; parent spot review of the diff (self-review, no independent verifier) (2026-12-20)
