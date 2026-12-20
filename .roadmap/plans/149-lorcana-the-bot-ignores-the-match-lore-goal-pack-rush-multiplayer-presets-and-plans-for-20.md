---
id: 149
title: Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20
type: bug
version: 0.5.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 149: Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:**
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
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
