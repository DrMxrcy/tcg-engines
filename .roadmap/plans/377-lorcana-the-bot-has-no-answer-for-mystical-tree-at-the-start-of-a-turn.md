---
id: 377
title: Lorcana: the bot has no answer for Mystical Tree at the start of a turn
type: bug
version: 0.8.10
status: planned
created: 2026-12-25
---

# 🐛 Plan 377: Lorcana: the bot has no answer for Mystical Tree at the start of a turn
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: Mystical Tree (006/69) waits in the beginning phase with 33 legal answers, the planner lists none and passTurn is refused. Same on 2c87370d2. The app builds its decision options from the planner.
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
