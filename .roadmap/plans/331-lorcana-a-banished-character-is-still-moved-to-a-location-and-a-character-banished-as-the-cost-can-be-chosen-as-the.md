---
id: 331
title: Lorcana: a banished character is still moved to a location, and a character banished as the cost can be chosen as the target (Starting Line, Hades - Strong Arm)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 279
bugsFound: 340
---

# 🐛 Plan 331: Lorcana: a banished character is still moved to a location, and a character banished as the cost can be chosen as the target (Starting Line, Hades - Strong Arm)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the second v0.8.4 release review. Sugar Rush Speedway - Starting Line banishes a character with 1 willpower left, then "moves" the discarded card to a location: its trigger pays out (Merlin's Shop and Smithy: 1 lore and 1 card). Hades - Strong Arm accepts the character paid as its cost as the target and then fails while executing.
- **Expected:** A character that left play is a new card (CR 7.1.6), so nothing moves it to a location. The character banished to pay for an ability is gone before the target is chosen (CR 4.4.3), so it can not be that target.
- **Repro steps:** Play Starting Line with its chosen character banished before the move resolves. Activate Hades - Strong Arm and banish the same character that is named as the target.

## 🩺 Root Cause
- **Culprit:** `move-to-location-effect.ts` moved any card it was given; `activate-ability.ts` checked the targets without looking at the cards that pay the cost.
- **Why:** Both paths trusted a card id that was chosen while the card was still in play.

## ✅ Acceptance
- **Passes when:** Starting Line leaves a banished character where it is, and "if you do" does not pay; a legal move from another location still works
  > accepted: 2026-12-24 Test "Starting Line does not move a character its damage banished" passes; the independent reviewer confirmed a move from another location still works and pays
- **Passes when:** activating Hades - Strong Arm with its own cost character as the target is refused before anything is paid, also when the engine picks the cost itself; the tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 with the source of 4af072e49 these fail, on b7061a092 they pass: Starting Line (plan 331), Candy Drift under a card, Hades - Strong Arm cost as target; the engine-picked cost case also fails on fbb5940b5
- **Fails if:** a legal move or a legal activation is lost, or a bot game plays out differently without a changed card in it

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: with the source of 4af072e49 these fail, on b7061a092 they pass: Starting Line, Candy Drift, Hades - Strong Arm (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: fbb5940b5 and 063e7c8ef: move-to-location-effect.ts, activate-ability.ts (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1920 pass 0 fail, cards 12248 pass 0 fail, adapter 54 pass 0 fail, types/lint/format clean on b7061a092 (fivem) (2026-12-24)
