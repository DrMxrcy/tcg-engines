---
id: 355
title: Lorcana: the bot never moves to a location when it has to pay with ink drops
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 312
---

# 🐛 Plan 355: Lorcana: the bot never moves to a location when it has to pay with ink drops
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (move-character-to-location.ts:550, planner.ts:3369). Older than v0.8.5.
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
