---
id: 342
title: Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 301
---

# 🐛 Plan 342: Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the card data, not reproduced. The text says reveal the top card and put a Dragon into your hand. The scry has min 0 for the hand and no reveal to all players. Check the other cards that reveal the top card through a scry.
- **Expected:** A card that says "reveal" shows the card to every player, and a card that must go to the hand can't stay in the deck.
- **Repro steps:** Quest with Sisu with a Dragon on top of the deck and answer that the Dragon goes to the bottom.

## 🩺 Root Cause
- **Culprit:** the card data of 15 cards that reveal the top of the deck, and getScryDestinationMin in scry-effect.ts.
- **Why:** The scry had no reveal for all players and min 0 for the hand. A plain min would have made the prompt impossible to answer when the card does not match, so the minimum is now limited to the cards that match.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 the Dragon can not stay out of the hand and the public log names it (054-sisu-uniting-dragon.test.ts)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the new tests fail on the old code and pass on the fix
- **Fails if:** a card that says "you may" forces the card into the hand, or a card that does not match blocks the prompt.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: tests for Sisu, Pongo, Mulan and Invited to the Ball and the catalog test fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit 50a9ff965: 15 cards show the card to everyone, and the minimum is never more than the cards that match (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Release review: Fairy Godmother - Magical Benefactor showed the top card without asking, although its player "may" reveal it. The player is now asked first (commit 74679f02e, with a test that fails on the old code).
