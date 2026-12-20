---
id: 170
title: Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 170: Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: TAXES SHOULD HURT triggers for each card discarded. Engine merges 7 simultaneous discards into one trigger (triggerAmount 7), dealing 1 damage. Skipped test: 003/characters/191-sheriff-of-nottingham-corrupt-official.test.ts:99 (found in CHORE-121)
- **Expected:** TAXES SHOULD HURT triggers once for each card discarded, even when discarded at the same time (up to 7 with A Whole New World).
- **Repro steps:** With Sheriff of Nottingham in play, play A Whole New World discarding 7 cards.

## 🩺 Root Cause
- **Culprit:** Sheriff's trigger subject on: "CONTROLLER"
- **Why:** triggered-abilities shouldDeduplicateDiscardBatch merges player-scoped discard triggers into one per batch

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 7 simultaneous discards give 7 triggers and 7 damage
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before Expected 7 Received 1, after pass; 442 nearby card tests pass
- **Fails if:** Prince John 002-089 or Mama Coco discard batching changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: ruling test un-skipped: before Expected 7 Received 1; ink/app 3b62ccc8a (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: Sheriff trigger on: { controller: "you" }; card data only; lane executor; self-review (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
