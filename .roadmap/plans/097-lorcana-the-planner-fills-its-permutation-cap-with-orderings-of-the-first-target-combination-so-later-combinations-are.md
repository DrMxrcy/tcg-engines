---
id: 97
title: Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried
type: bug
version: 0.2.0
status: planned
created: 2026-12-18
foundIn: 77
---

# 🐛 Plan 97: Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R4): planner.ts ~1493-1517 pushPermutation keeps the first combination's permutations up to the cap; if all fail validation the bot has no answer again (BUG-77 fallback only drops base targets). Overflow diagnostics also report a fabricated actual: cap + 1 (~1457-1462, ~1730, ~2570).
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
