---
id: 105
title: Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 97
---

# 🐛 Plan 105: Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: planner.ts:1526 omits the lower-bound note when targetVariants was sliced to 16; countBoundedCombinations can drop below COUNT_SATURATED after saturating; ink/app Math.max undercounts damage-move reverse pairs; countProduct never called.
- **Expected:** Planner overflow diagnostics mark every count that is a lower bound (sliced target variants, saturated counts, damage-move reverse pairs on ink/app) and the unused countProduct helper is removed. Dead overflow branches at the two MAX_SAFE_INTEGER call sites are removed or made reachable.
- **Repro steps:** Unit test: pool of 8 choose 3 any order (56 combinations x 6 orderings) gives a diagnostic flagged as a lower bound; countBoundedCombinations stays saturated once it saturates.

## 🩺 Root Cause
- **Culprit:** `automation/planner.ts` (BUG-97 branch c640b2dac): ordered-overflow message :1526, countBoundedCombinations :908, countProduct :919, overflow branches :1287/:1389; ink/app d70be4dab Math.max undercount :1799.
- **Why:** BUG-97 added honest counts for the common case only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** planner candidate output, ordering or determinism changes (diagnostics text only), or planner tests change.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
