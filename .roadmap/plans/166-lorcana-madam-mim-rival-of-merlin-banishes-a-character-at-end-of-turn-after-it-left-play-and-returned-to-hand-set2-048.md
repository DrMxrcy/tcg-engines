---
id: 166
title: Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 166: Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: a character returned to hand is a new object; the end-of-turn banish no longer applies. Engine moves it hand->discard. Skipped test: 002/characters/048-madam-mim-rival-of-merlin.test.ts:86 (found in CHORE-121)
- **Expected:** a character that left play and came back (bounce, replay, put under another card) is a new card; Madam Mim's end-of-turn banish no longer applies to it (set2-048, CR 7.1.6).
- **Repro steps:** Madam Mim plays a character; Arthur returns it to hand; pass the turn.

## 🩺 Root Cause
- **Culprit:** delayed previous-target registrations kept the card id after it left play (shift-stack.ts moveCardOutOfPlayWithStack, put-under-effect.ts)
- **Why:** nothing released a delayed trigger bound to a card when that card left play

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 bounce, replay and put-under no longer get banished at end of turn (Mim + Candy Drift tests)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 Mim 2 tests and Candy Drift put-under fail before, 16 pass after; verifier reran with shift-stack reverted: 2 fail
- **Fails if:** Candy Drift or Mim banish a character that stayed in play

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Mim ruling tests before: Expected "hand" Received "discard"; Expected "play" Received "discard"; Candy Drift put-under before: Expected length 0 Received 1; ink/app 461f14425 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: releaseDelayedTriggersBoundTo in moveCardOutOfPlayWithStack and put-under-effect moveThisCardUnderTarget (CR 7.1.6); lane executor; verifier (sonnet) PARTIAL -> put-under fixed -> parent self-review of the second diff (loop cap); queued-trigger and multi-target notes left as is (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 461f14425: engine 1678 pass / 1 fail (baseline); cards 11585 pass / 7 fail (baseline); check-types engine/cards 0 errors (2026-12-20)
