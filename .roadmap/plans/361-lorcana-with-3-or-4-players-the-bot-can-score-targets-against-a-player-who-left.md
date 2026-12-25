---
id: 361
title: Lorcana: with 3 or 4 players the bot can score targets against a player who left
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 361: Lorcana: with 3 or 4 players the bot can score targets against a player who left
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: after player two concedes, buildAutomatedActionTargetLookups in automation/deck-profile.ts still returns player two as the opponent. buildAutomatedActionDeckPlanningMetadata picks the opponent the same way. The board lists them in removedPlayers.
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
