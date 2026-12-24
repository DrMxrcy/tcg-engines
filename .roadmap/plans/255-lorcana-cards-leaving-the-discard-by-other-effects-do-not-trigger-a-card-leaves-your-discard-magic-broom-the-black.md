---
id: 255
title: Lorcana: cards leaving the discard by other effects do not trigger "a card leaves your discard" (Magic Broom, The Black Cauldron with Kristoff - Icy Explorer)
type: bug
version: 0.8.3
status: done
created: 2026-12-24
foundIn: 225
---

# 🐛 Plan 255: Lorcana: cards leaving the discard by other effects do not trigger "a card leaves your discard" (Magic Broom, The Black Cauldron with Kristoff - Icy Explorer)
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** shuffle-into-deck-effect.ts:81 and put-under-effect.ts:259, :277 record the discard exit but emit no leave-discard event; both reproduced by the v0.8.2 release review. Same shape, traced only: put-in-hand-effect.ts:103, play-card-effect.ts:1209, :1345, :1403, state/match-rules.ts:291.
- **Expected:** Every card that leaves a discard triggers "a card leaves your discard" once.
- **Repro steps:** With Kristoff - Icy Explorer in play, move a card out of your discard with Magic Broom - Bucket Brigade, The Black Cauldron, Revive or a Pack Rush reshuffle.

## 🩺 Root Cause
- **Culprit:** shuffle-into-deck, put-under, put-in-hand and play-card effects, and `refillDeckFromDiscard`
- **Why:** Each counted the exit but only some paths also sent the event. `recordCardLeftDiscard` (state/discard-exit.ts) now does both.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 4 new tests in 051-kristoff-icy-explorer.test.ts (Magic Broom, The Black Cauldron, Revive, Pack Rush reshuffle): all 4 fail on the old engine, pass on the new one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 4 new tests in 051-kristoff-icy-explorer.test.ts (Magic Broom, The Black Cauldron, Revive, Pack Rush reshuffle): all 4 fail on the old engine, pass on the new one
- **Fails if:** one card leaving a discard triggers twice, or a reshuffle at the end of a turn skips the trigger.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 4 new tests in 051-kristoff-icy-explorer.test.ts (Magic Broom, The Black Cauldron, Revive, Pack Rush reshuffle): all 4 fail on the old engine, pass on the new one (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 3acf599c5 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: full suites on fivem at 059163204: engine 1907 pass / 0 fail, cards 12069 / 0, adapter 53 / 0; types 0 errors; format and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review: Gyro Gearloose - Gadget Whiz was missed (put-on-top-effect.ts did not record the exit). Fixed in ink/app 1e6fcf161, with a test that fails on 890e74980. A walk over all cards with put-on-top, move-card, scry and search effects found no other.
