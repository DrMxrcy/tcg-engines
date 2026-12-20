---
id: 169
title: Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 169: Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: all revealed characters with cost 2 or less go to hand. Engine hand destination is min 0 / max 3, accepting 1 of 2. Skipped test: 003/characters/008-lucky-the-15th-puppy.test.ts:258 (found in CHORE-121)
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 a 1-of-2 pick is rejected, all or none accepted (008-lucky-the-15th-puppy.test.ts, scry-all-or-none-destination.test.ts)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 10 pass; engine test fails on old validator
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
