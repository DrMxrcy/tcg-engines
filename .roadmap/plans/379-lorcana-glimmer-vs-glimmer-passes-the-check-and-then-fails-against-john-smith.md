---
id: 379
title: Lorcana: Glimmer vs Glimmer passes the check and then fails against John Smith
type: bug
version: 0.8.10
status: planned
created: 2026-12-25
---

# 🐛 Plan 379: Lorcana: Glimmer vs Glimmer passes the check and then fails against John Smith
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, 4 players: validate accepts Glimmer vs Glimmer (005/130) against John Smith - Undaunted Protector, execute fails with TARGET_DO_YOUR_WORST_RESTRICTION, and the planner lists the move. Same on 2c87370d2.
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
