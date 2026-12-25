---
id: 361
title: Lorcana: with 3 or 4 players the bot can score targets against a player who left
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 361: Lorcana: with 3 or 4 players the bot can score targets against a player who left
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: after player two concedes, buildAutomatedActionTargetLookups in automation/deck-profile.ts still returns player two as the opponent. buildAutomatedActionDeckPlanningMetadata picks the opponent the same way. The board lists them in removedPlayers.
- **Expected:** The bot reads the deck and matchup of an opponent who is still in the game.
- **Repro steps:** Three seats, the second player concedes: opponentId stays the second player.

## 🩺 Root Cause
- **Culprit:** automation/deck-profile.ts, buildAutomatedActionTargetLookups and buildAutomatedActionDeckPlanningMetadata.
- **Why:** They took the first other player of the seat order without removedPlayers (CR 9.2.3).

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 opponent-in-game.test.ts: after a concede with 3 seats the third player is the opponent
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 fails on 564125575, passes on the fix
- **Fails if:** a two-player game reads another opponent than before

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fails on 564125575, passes on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: opponent-in-game.test.ts: after a concede with 3 seats the third player is the opponent (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)
