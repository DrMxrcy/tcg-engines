---
id: 140
title: Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"
type: bug
version: 0.4.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** other up-to effects change.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
