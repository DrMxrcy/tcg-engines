---
id: 170
title: Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 170: Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: TAXES SHOULD HURT triggers for each card discarded. Engine merges 7 simultaneous discards into one trigger (triggerAmount 7), dealing 1 damage. Skipped test: 003/characters/191-sheriff-of-nottingham-corrupt-official.test.ts:99 (found in CHORE-121)
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 7 simultaneous discards give 7 triggers and 7 damage
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before Expected 7 Received 1, after pass; 442 nearby card tests pass
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
