---
id: 410
title: Lorcana: a revealed character is played without the question to enter exerted
type: bug
version: 0.8.12
status: done
created: 2026-12-31
---

# 🐛 Plan 410: Lorcana: a revealed character is played without the question to enter exerted
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: Kristoff's Lute or Dash Parr reveals a character with Bodyguard or Merida - Wisp Conjurer. The engine accepts enterPlayExerted, but the prompt does not say that the choice exists, so a screen does not ask. The same in v0.8.10.
- **Expected:** The prompt tells the screen that the revealed character may enter play exerted, so the player is asked.
- **Repro steps:** Kristoff's Lute or Dash Parr - Super Fast reveals a character with Bodyguard, or Merida - Wisp Conjurer; choose to play it.

## 🩺 Root Cause
- **Culprit:** `buildRevealedPlaySelectionContext` in `selection-context.ts`.
- **Why:** Paying ink asked for nothing, and the question whom to shift onto did not list the revealed card in `playCardEntryModeCandidateIds`. Now paying ink asks for the revealed card itself, like a play from hand, unless `enterPlayExerted` came with the answer. For Shift and other costs the question names the card.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 The prompt lists the card in playCardEntryModeCandidateIds, and it enters as chosen; the bot answers it.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 10 tests fail on the e4e76d80b engine and pass on the fix; the screen test also fails on the old simulator code.
- **Fails if:** a player or the bot gets stuck, or other revealed cards get an extra question.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 133-kristoffs-lute.test.ts: 10 of the 12 new tests fail on the e4e76d80b engine (both cards, ink and Shift). (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 93b122dad; 44c8e323b tests the screen. An independent read-only review (Sonnet) of a6c9783ae..fc5795f55 confirmed it. The two later commits were self-reviewed. Not checked: the question in a real browser. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on 3c37dcf76 (fivem): engine 2132 pass / 0 fail, cards 12512 / 0 (12494 before), server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 600 from 120000 on fc5795f55 and 300 from 130000 on 3c37dcf76, all clean. (2026-12-31)
