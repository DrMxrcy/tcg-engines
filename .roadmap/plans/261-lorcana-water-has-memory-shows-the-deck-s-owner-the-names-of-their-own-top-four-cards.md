---
id: 261
title: Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 334, 337
---

# 🐛 Plan 261: Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B6, reproduced. project-board.ts:333 treats every own zone as visible, the deck included (CR 7.2.2).
- **Expected:** Nobody can look at a deck, its owner included (CR 7.2.2). Only the player an effect lets look learns the cards.
- **Repro steps:** Player one plays Water Has Memory on player two's deck; player two's board and view contain the ids of the four cards.

## 🩺 Root Cause
- **Culprit:** card-visibility (then project-board.ts:333) counted every zone a player owns as visible to them, the deck included.
- **Why:** The rule was written for hands and was applied to all private zones.

## ✅ Acceptance
- **Passes when:** only the player who looks is sent the looked-at cards, for every deck owner, in 2 and 3 player games
  > accepted: 2026-12-24 e0ad0f519: own-deck-visibility.test.ts, 2 and 3 players, every deck owner. independent verifier (sonnet, fresh context) at 9f55852f6: deck-search candidates still reach their chooser
- **Passes when:** own-deck-visibility.test.ts fails on the old code and passes on the fix
  > accepted: 2026-12-24 own-deck-visibility.test.ts: 3 tests fail on d7105382a, all pass on the fix
- **Fails if:** deck searches, scry or play-from-top prompts no longer reach their chooser

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: own-deck-visibility.test.ts: 3 tests fail on the old source (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app e0ad0f519 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
