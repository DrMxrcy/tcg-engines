---
id: 203
title: Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 203: Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: removePlayerFromGame (player-removal.ts) never removes the player from status.pendingMulligan, so mulligan.endIf (pendingMulligan empty) can never pass; a removed non-chooser can still be picked by chooseWhoGoesFirst and is dealt an opening hand; a chooser leaving runs continuePendingTurnTransition during setup; if the removed player is otp, main game opens turn 1 for them. BUG-199 makes clock/disconnect forfeits reach this path. Unreproduced until a failing test.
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
