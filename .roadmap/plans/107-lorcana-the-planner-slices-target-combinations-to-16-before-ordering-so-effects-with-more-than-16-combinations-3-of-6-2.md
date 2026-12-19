---
id: 107
title: Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 97
---

# 🐛 Plan 107: Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: buildTargetVariants slices at planner.ts:1320-1323 and :1421-1424 (ink/app :1270,:1371) before expandOrderedTargetVariants. 6 targets choose 3 = 20 combinations; a validator accepting only one of the last 4 gives 0 candidates, the BUG-97 symptom. Also: overflow diagnostic branches at :1287 and :1389 are dead (enumerate called with MAX_SAFE_INTEGER); resolution cap x optionalValues applies to all four families, not only ordered effects.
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
