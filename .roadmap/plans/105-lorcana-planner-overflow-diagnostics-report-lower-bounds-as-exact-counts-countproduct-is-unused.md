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
