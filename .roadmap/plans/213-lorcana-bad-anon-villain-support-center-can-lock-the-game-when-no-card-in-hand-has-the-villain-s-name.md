---
id: 213
title: Lorcana: Bad-Anon - Villain Support Center can lock the game when no card in hand has the Villain's name
type: bug
version: 0.7.0
status: done
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 213: Lorcana: Bad-Anon - Villain Support Center can lock the game when no card in hand has the Villain's name
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** Introduced by plan 209 (ink/app e0428a6c9). The granted ability, used without naming a card, offered every character in hand; the new check refused all of them, the choice is mandatory, and the turn cannot be passed. Found by the Fable review, reproduced by a test.
- **Expected:** Only cards with the Villain's name are offered. With none in hand the ability does nothing and the turn goes on.
- **Repro steps:** Put Ratigan at Bad-Anon with 3 ink and two characters with other names in hand, use the granted ability without naming a card, then pass the turn (005/locations/203 test).

## 🩺 Root Cause
- **Culprit:** `getEligibleZoneCardsForPlayCardEffect` in `selection-context.ts`.
- **Why:** The picker had its own copy of the free-play rules without `sameNameAsSource`, `name` and `sameInstanceAsSource`, so it offered cards that the check from plan 209 refuses. It now asks the same function.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 two new tests in 005/locations/203 fail before, pass after; final gate on ink/app 43af13169 (fivem): engine 1874 pass/1 known fail, cards 11948 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 two new tests in 005/locations/203 fail before, pass after
- **Fails if:** a card that can legally be played is no longer offered.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: two new tests in 005/locations/203 fail before, pass after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 43af13169; rechecked by an independent Fable reviewer: ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: final gate on ink/app 43af13169 (fivem): engine 1874 pass/1 known fail, cards 11948 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues (2026-12-22)
