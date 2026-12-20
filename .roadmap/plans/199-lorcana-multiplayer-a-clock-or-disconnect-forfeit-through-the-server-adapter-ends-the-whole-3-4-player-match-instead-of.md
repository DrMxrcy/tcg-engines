---
id: 199
title: Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 199: Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: lorcana-server-adapter/src/lorcana-server-engine.ts:117 forfeit(winnerId, reason) calls engine.forfeitGame(winnerId, reason) with no loserId; ServerGameEngine.forfeit has no loser parameter. In a 3-4 seat game a timeout/disconnect forfeit ends the match for winnerId. Plan 144 acceptance (clock removes the player, game goes on) is met only at the LorcanaServer.forfeitGame API (options.loserId), not through the adapter.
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
