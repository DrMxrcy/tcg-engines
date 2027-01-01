---
id: 408
title: Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger
type: bug
version: 0.8.12
status: done
created: 2026-12-31
---

# 🐛 Plan 408: Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Random game 90363 (REAL_CARD_FROM=90363 REAL_CARD_GAMES=1, 2 players): the board of player one names their own Merlin - Squirrel (002/54) by his real id as the source of a trigger while he is in their deck. Same result on aedd75d77 (v0.8.10), so it is not new in v0.8.11.
- **Expected:** The player who has to answer a trigger sees which card it comes from, also when that card went to a hidden zone. Nobody else sees it.
- **Repro steps:** Random game 90363, or: the opponent plays Under the Sea while you have Merlin - Squirrel in play. He goes to the bottom of your deck and his trigger waits for you.

## 🩺 Root Cause
- **Culprit:** `real-card-games.test.ts`: the check, not the engine.
- **Why:** `project-board.ts` shows the source of a waiting trigger to the player who answers it, on purpose (plan 330), and hides it from everybody else. Everybody saw Merlin leave play, so his id tells nothing new. The check knew this for prompts but not for waiting triggers.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Seed 90363: 1 pass / 0 fail with the corrected check.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The random game check fails on seed 90363 before the change and passes after. The new visibility test passes on old and new engine code, because the engine did not change.
- **Fails if:** the check misses another hidden card, or the opponent's board names Merlin.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: REAL_CARD_FROM=90363 REAL_CARD_GAMES=1 on e4e76d80b: 1 fail, HIDDEN CARD SHOWN trigger of Merlin 002/54. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: a6c9783ae: only the check changed, the engine was right. New test in own-deck-visibility.test.ts: only the player who answers sees the source, and only there. An independent read-only review (Sonnet) of a6c9783ae..fc5795f55 confirmed it. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on 3c37dcf76 (fivem): engine 2132 pass / 0 fail, cards 12512 / 0 (12494 before), server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 600 from 120000 on fc5795f55 and 300 from 130000 on 3c37dcf76, all clean. (2026-12-31)
