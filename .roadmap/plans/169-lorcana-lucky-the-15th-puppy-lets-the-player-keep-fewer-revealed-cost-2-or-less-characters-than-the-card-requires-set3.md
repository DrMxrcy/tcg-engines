---
id: 169
title: Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 169: Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: all revealed characters with cost 2 or less go to hand. Engine hand destination is min 0 / max 3, accepting 1 of 2. Skipped test: 003/characters/008-lucky-the-15th-puppy.test.ts:258 (found in CHORE-121)
- **Expected:** Good As New puts either all revealed cost-2-or-less characters into hand or none (ravensburger-input.json ruling).
- **Repro steps:** Reveal two cost-2-or-less characters with Lucky - The 15th Puppy and pick only one for the hand.

## 🩺 Root Cause
- **Culprit:** scry-effect.ts validateScrySelection; Lucky's hand destination
- **Why:** scry destinations had no all-or-none rule, so any subset up to max was accepted

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 a 1-of-2 pick is rejected, all or none accepted (008-lucky-the-15th-puppy.test.ts, scry-all-or-none-destination.test.ts)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 10 pass; engine test fails on old validator
- **Fails if:** any scry card without allOrNone changes behaviour

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: ruling test un-skipped: before "Expected command not to succeed, but received success" (9 pass 1 fail); ink/app 166038ce0 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: scry destination allOrNone (lorcana-types additive), validateScrySelection rejects a partial hand pick, Lucky sets it; lane executor; verifier (sonnet) CONFIRMED (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
