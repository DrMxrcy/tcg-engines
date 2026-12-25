---
id: 362
title: Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 362: Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: with Megara - Captivating Cynic and two cards in hand the bot is offered only the discard mode. isProjectedOrOptionLegal in automation/planner.ts knows only the target "SELF", not the self selector (Megara) or "THIS_ITEM" (Containment Unit, read in the code).
- **Expected:** With cards in hand the bot is offered both the discard and the banish of Megara - Captivating Cynic and Containment Unit.
- **Repro steps:** Play an item with 'discard a card or banish this item' with cards in hand: only the discard is offered.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, isProjectedOrOptionLegal.
- **Why:** A banish was legal only for the target "SELF" or a chosen one, so the self selector, THIS_ITEM and every other target counted as illegal and the discard as forced. Now the string targets and the self selector that name the source are read, for a banish and a return to hand, and any other target that is not chosen counts as legal: the engine checks the choice.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bot-offers.test.ts: both choices offered for SELF, THIS_ITEM, the self selector and ALL_OPPOSING_ITEMS
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the last three fail on 564125575 (SELF worked before); all pass on the fix
- **Fails if:** the bot is offered a choice the engine refuses

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: the last three fail on 564125575 (SELF worked before); all pass on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bot-offers.test.ts: both choices offered for SELF, THIS_ITEM, the self selector and ALL_OPPOSING_ITEMS (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Release review: a banish of all opposing items or characters inside an "or" would be offered to the bot also when there is nothing to banish; the engine then uses the other side. No card has such an "or", so it stays.
