---
id: 237
title: Lorcana: an expired window or a forfeit can end a game with no winner or with a player who already left
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 an expired window in a two-player game names the winner, and a forfeit to a removed seat is refused.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 time-control.test.ts and player-removal.test.ts cases fail on the old engine and pass on 677bb7135.
- **Fails if:** concede or reserve expiry changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: time-control.test.ts and player-removal.test.ts cases fail on the old engine and pass on 677bb7135. (2026-12-24)
- [x] Step 2: Set the winner and always check that it is still in the game.
  > evidence: The winner is always checked to be still in the game. Concede and reserve expiry tests pass unchanged. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
