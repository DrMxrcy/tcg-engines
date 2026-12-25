---
id: 360
title: Lorcana: a manual move accepts amounts that are not whole numbers
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 360: Lorcana: a manual move accepts amounts that are not whole numbers
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 26, reproduced: manualSetDamage, manualSetLore and manualSetInkDrops take NaN, Infinity and 1.5; only negative numbers are refused (runtime-moves/debug/manual-moves.ts). Only trusted calls in the same process can send them.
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
