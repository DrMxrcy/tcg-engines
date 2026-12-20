---
id: 204
title: Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
foundIn: 144
---

# 🐛 Plan 204: Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** External audit 2026-12-20, checked in code: core/runtime/time-control.ts handleReserveExpiry sets gameEnded and winner = getOpponentId(state, playerId); handleWindowExpiry forfeit branch ends the game. With 3-4 seats the timed-out player should leave (CR 9.2.3 extension per plan 144) and play go on. Confirm which hosts reach this path. Unreproduced until a failing test.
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
