---
id: 104
title: Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 99
---

# 🐛 Plan 104: Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: the three chosen-by cases in discard-zero-minimum-per-player.test.ts only check the effect ends; a skipped second prompt would still pass.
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
