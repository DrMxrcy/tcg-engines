---
id: 375
title: Lorcana: the bot can miss the only target Do Your Worst allows
type: bug
version: 0.8.9
status: done
created: 2026-12-25
---

# 🐛 Plan 375: Lorcana: the bot can miss the only target Do Your Worst allows
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found by the four-player bot games of v0.8.9 (Coconut, seed 2035). A character that must be chosen if able makes every other target illegal. The planner keeps the 8 best targets of a larger pool and the forced character was not among them, so the bot had no answer to Hades - Looking for a Deal and conceded. Read in the code: older than v0.8.9.
- **Expected:** The bot offers a legal answer whenever there is one, also when the character it must choose is not among its 8 best targets.
- **Repro steps:** Give the opponent John Smith - Undaunted Protector and 12 stronger characters, and let the bot play Dragon Fire or Hades - Looking for a Deal: it finds no legal target.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, buildTargetVariants.
- **Why:** The list of targets is cut to the 8 best before the engine checks them. John Smith makes all others illegal, so when he is cut off every answer is refused. He now comes first when a list is cut.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 The bot chooses John Smith for Dragon Fire and Hades; game seed 2035 ends with a winner
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 193-john-smith-undaunted-protector.test.ts: both new tests fail on the old planner and pass on the fix
- **Fails if:** the order of targets changes when nothing is cut off, or the bot plays a card it could not play

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: John Smith bot tests: 2 fail on the old planner, 2 pass on the new (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: ink/app 08d92ae62; self-review of the diff, no independent review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: Suites at 08d92ae62: engine 2117/0, cards 12351/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean; 180 bot games (100 with 2, 40 with 3, 40 with 4 seats) all end with a winner, no failed move (2026-12-25)
