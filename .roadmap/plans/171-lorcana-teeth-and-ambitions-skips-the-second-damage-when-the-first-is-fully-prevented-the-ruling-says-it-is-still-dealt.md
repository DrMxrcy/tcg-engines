---
id: 171
title: Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 171: Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Ruling: the second damage happens even if the first was prevented. Existing test 002/actions/130-teeth-and-ambitions.test.ts:31 asserts the opposite; the fix changes that test. Related to Beast - Selfless Protector (same card in its ruling). (found in CHORE-121)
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
