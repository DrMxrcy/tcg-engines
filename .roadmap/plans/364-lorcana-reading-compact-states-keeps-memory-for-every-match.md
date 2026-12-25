---
id: 364
title: Lorcana: reading compact states keeps memory for every match
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 364: Lorcana: reading compact states keeps memory for every match
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured: 2,000 matches leave 17 MB in normalizationBaselineCache (core/runtime/network-state.ts), about 9 KB per match, and nothing removes them. No caller exists today, see the plan on lost reveals.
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
