---
id: 237
title: Lorcana: an expired window or a forfeit can end a game with no winner or with a player who already left
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 237: Lorcana: an expired window or a forfeit can end a game with no winner or with a player who already left
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** handleWindowExpiry sets no winner; forfeitGame without loserId accepts a removed player. Traced, not run.
- **Expected:** The winner is always a player still in the game.
- **Repro steps:** Expire the window in a 2-player game; forfeit a 3-player game to a removed seat.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/core/runtime/time-control.ts:441 and lorcana-engine/src/runtime-moves/moves/turn/forfeit-game.ts:27
- **Why:** The winner is never set, and the removal check depends on loserId. The app uses neither path.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** concede or reserve expiry changes.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Set the winner and always check that it is still in the game.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
