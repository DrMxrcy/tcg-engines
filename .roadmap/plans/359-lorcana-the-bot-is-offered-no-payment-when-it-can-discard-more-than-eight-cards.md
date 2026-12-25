---
id: 359
title: Lorcana: the bot is offered no payment when it can discard more than eight cards
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 359: Lorcana: the bot is offered no payment when it can discard more than eight cards
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured: an ability that costs a chosen discard is offered 8 times with 8 cards in hand and never with 9 or more. automation/planner.ts pushSelectionGroup drops the whole group when it is over the limit instead of keeping the first ones.
- **Expected:** The bot is offered the first payments of a hand above the search cap.
- **Repro steps:** A character with a 'choose and discard a card' cost and 10 cards in hand: no activation offered.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, pushSelectionGroup.
- **Why:** A pool above targetPool (8) dropped the whole group instead of being cut. Now the first cards are kept and the cut is reported.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bot-offers.test.ts: 8 payments offered with 10 cards, for discard and reveal, cut reported
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 fails on 564125575, passes on the fix
- **Fails if:** a payment with more offers than the combination cap, or no report of the cut

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fails on 564125575, passes on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bot-offers.test.ts: 8 payments offered with 10 cards, for discard and reveal, cut reported (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The same limit applies to a reveal cost that does not ask for a shared name.
- **Ruling (2026-12-24, agent):** Release review: the characters for an exert cost were cut before the check that they can pay, so the only ready Prince could be left out. Fixed in 874c6345f with a test that fails before it.
