---
id: 371
title: Lorcana: the search bot counts the lore of a player who left
type: bug
version: 0.8.8
status: done
created: 2026-12-24
---

# 🐛 Plan 371: Lorcana: the search bot counts the lore of a player who left
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 review, read in the code. automation/ismcts-policy.ts scorePlayout takes the highest lore of all other players, and a player who left (CR 9.2.3) keeps their lore. So with 3 or 4 players every unfinished playout is scored against a player who is out.
- **Expected:** An unfinished playout is scored against the best opponent still in the game, and scores 0 when the bot itself has left.
- **Repro steps:** Four players, one with 15 lore concedes, the best one left has 5: passing scored 0.125 instead of 0.375.

## 🩺 Root Cause
- **Culprit:** automation/ismcts-policy.ts, scorePlayout.
- **Why:** It took the highest lore of all players, and a player who left keeps their lore (CR 9.2.3).

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 opponent-in-game.test.ts: 0.375 against the opponent who is left, 0 for a bot that left
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 both tests fail on 6361704c6, pass on the fix
- **Fails if:** a game with two players is scored otherwise than before

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: both tests fail on 6361704c6, pass on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: opponent-in-game.test.ts: 0.375 against the opponent who is left, 0 for a bot that left (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, 23c33339d: engine 2098 pass, cards 12308, server-adapter 60, interaction 61, types 78, 0 fail; types 0 errors on every commit; simulator 1623 (one process per file) and 180 bot games (all with a winner, 0 issues, 0 refused moves) on b036eb26b, only a test was added after it; independent review by a verifier (sonnet) in two passes, plus self-review (2026-12-24)
