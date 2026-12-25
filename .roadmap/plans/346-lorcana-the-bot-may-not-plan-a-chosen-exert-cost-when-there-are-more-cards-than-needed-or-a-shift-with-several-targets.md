---
id: 346
title: Lorcana: the bot may not plan a chosen exert cost when there are more cards than needed, or a Shift with several targets
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 312
---

# 🐛 Plan 346: Lorcana: the bot may not plan a chosen exert cost when there are more cards than needed, or a Shift with several targets
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Suspected while building v0.8.5, not reproduced (Aurora - Lore Guardian for the exert cost). Check first with a test on the automated actions.
- **Expected:** The bot offers each legal payment: ready items for an exert cost, cards in hand for a reveal cost, and one character of each name for a Duo Shift.
- **Repro steps:** Enumerate the bot actions for an ability that exerts an item with three items in play, and for a Duo Shift with three possible characters.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts buildAbilityCostSelectionGroups and enumeratePlayCostModes, move-adapter.ts.
- **Why:** The planner knew four kinds of chosen costs, not items to exert or cards to reveal, and offered a Duo Shift with one target, which the engine refuses. The exert cost of characters named in the report already worked.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 the three missing payments are offered and the bot can take them
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 three tests fail on the old code and pass on the fix
- **Fails if:** the bot offers a payment the engine refuses.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bot-offers.test.ts: the item, reveal and Duo Shift tests fail on the old code; the exert cost of characters already worked (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit 520426ec0; the engine check decides on each offer, so an illegal payment is not listed (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Only the item, reveal and Duo Shift payments were missing. The exert cost of characters named in the title already worked, also with more characters than needed.
- **Ruling (2026-12-24, agent):** Release review: with "reveal 2 cards with the same name" the bot could miss a pair in a hand of 7 and saw none in a hand of 9 or more. It now groups the hand by name first (commits 5d72a5dee, aa56d7ab5 and 564125575). Reveal costs without a shared name keep the limit of 8 cards, see #359.
