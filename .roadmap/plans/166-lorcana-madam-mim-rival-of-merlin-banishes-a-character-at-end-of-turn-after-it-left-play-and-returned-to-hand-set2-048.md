---
id: 166
title: Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 166: Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: a character returned to hand is a new object; the end-of-turn banish no longer applies. Engine moves it hand->discard. Skipped test: 002/characters/048-madam-mim-rival-of-merlin.test.ts:86 (found in CHORE-121)
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
