---
id: 149
title: Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20
type: bug
version: 0.5.0
status: done
created: 2026-12-19
---

# 🐛 Plan 149: Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** The bot plans for 20 lore in Pack Rush (15) and multiplayer presets: automation compares lore against a fixed 20 and uses fixed 15/10 challenge thresholds, so at 13 lore in Pack Rush it challenges instead of questing to win.
- **Expected:** Bot evaluation reads the lore needed to win from match rules instead of a fixed 20, so it plays correctly in Pack Rush and the multiplayer/Coconut presets.
- **Repro steps:** Start a match with a lore goal other than 20 (Pack Rush 15, Coconut 25); the bot values lore as if the goal were 20.

## 🩺 Root Cause
- **Culprit:** automation planner and strategy families use a fixed 20.
- **Why:** written for the 2-player 20-lore game

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 bot quests to 15 and wins in Pack Rush
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 2 pass; nearby 146 pass
- **Fails if:** 2-player 20-lore outcomes change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 tests before: Expected 15 Received undefined; bot challenged instead of the winning quest (0 pass 2 fail); ink/app b32401731 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: projected loreToWin (only when not 20; additive optional field), getPlayerLoreGoal, challenge thresholds goal-5 and goal/2; lane executor; parent self-review; 2-player digest identical before/after (24 games, a7005a03) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 863a98010 (batch: 131,149,150,162,186): engine 1688 pass / 1 fail (baseline); cards 11625 pass / 7 fail (baseline); check-types 0 errors (2026-12-20)
