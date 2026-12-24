---
id: 347
title: Lorcana: the bot counts locations and Reckless characters when it checks for a winning quest
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 313
---

# 🐛 Plan 347: Lorcana: the bot counts locations and Reckless characters when it checks for a winning quest
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review. With 18 of 20 lore, one ready character with 1 lore and a location with 1 lore, the bot quests first as if it could win. Only characters can quest (CR 4.5.1), and Reckless characters cannot (CR 8.7).
- **Expected:** Locations and Reckless characters do not count towards a winning quest.
- **Repro steps:** Hold a playable card with 18 of 20 lore, one ready character with 1 lore and a ready location or Reckless character with 1 lore, and ask a deck-aware bot for its first move.

## 🩺 Root Cause
- **Culprit:** automation/strategy/common.ts, getQuestPotentialForPlayer.
- **Why:** the helper added the lore of every ready card in play. Plan 313 made the deck-aware bots depend on it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the bot-offers tests pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bot-offers.test.ts: 5 fail at e78bcd69e, 0 fail at 3682057ca
- **Fails if:** a quest that does win the game is no longer put first

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-offers.test.ts: 5 fail at e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: the bot-offers tests pass at 3682057ca (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail. Reviewed by an independent verifier (different model), no regression found. (2026-12-24)
