---
id: 407
title: Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand
type: bug
version: 0.8.11
status: done
created: 2026-12-31
foundIn: 384
---

# 🐛 Plan 407: Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Random game 50039 (4 players) on ink/app and on v0.8.10: Dig a Little Deeper with 1 card in the deck. "Look at the top 7 cards of your deck. Put 2 into your hand" asks for 2 of the 1 looked-at card, so every answer is refused and the game cannot go on. A player does as much as possible (CR 1.2.3 / 6.1.5): the 1 card goes to the hand.
- **Expected:** The player puts as many cards in hand as there are, and the game goes on.
- **Repro steps:** Play Dig a Little Deeper with 1 card in the deck.

## 🩺 Root Cause
- **Culprit:** `scry-effect.ts`, `getScryDestinationMin`: the required number was not limited to the cards looked at.
- **Why:** A deck shorter than the required number left no legal answer. How Far I'll Go and What Else Can I Do? also need a second card for their inkwell part, so that part now applies only with 2 cards.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Random game 50039 finishes, and Dig a Little Deeper with 1 card puts it in hand.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 3 tests fail on v0.8.10 and pass on the fix (Dig a Little Deeper 1, How Far I'll Go 2).
- **Fails if:** a player with enough cards can put fewer in hand than the card says.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3 tests fail on v0.8.10 (162-dig-a-little-deeper.test.ts 1, 161-how-far-ill-go.test.ts 2). 8 test files on v0.8.10: 20 fail / 49 pass. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: ef63206ca. Independent review (Sonnet, read-only): confirmed, no defect. Own spec and quality pass. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on the final code (same tree as ef63206ca): engine 2132 pass / 0 fail, cards 12491 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 60000), run before the last step of plan 391 was added: 20 of 20 clean. (2026-12-31)
