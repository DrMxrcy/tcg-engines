---
id: 335
title: Lorcana: your own view drops a card you played from the per-turn lists once it is facedown in your inkwell
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 329
---

# 🐛 Plan 335: Lorcana: your own view drops a card you played from the per-turn lists once it is facedown in your inkwell
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the second v0.8.4 release review. Play a character and put it into your inkwell with Let It Go: cardsPlayedThisTurn in the own filtered view is one shorter than in the game once the reveal ends. Coconut Madrigal Family has no test for the source filter of plan 327.
- **Expected:** The lists of cards played this turn keep their length for everyone (counting "played this turn" needs it), without an id a viewer may not see.
- **Repro steps:** Play a card, put it facedown into your inkwell the same turn, and compare your own view with the real state.

## 🩺 Root Cause
- **Culprit:** `project-board.ts` dropped hidden ids from the list for the owner instead of keeping a nameless entry.
- **Why:** Plan 329 fixed the ink list only; the other per-turn lists still used the old filter.

## ✅ Acceptance
- **Passes when:** every per-turn list in the view of the owner, an opponent and a spectator is as long as the real one and holds no hidden id
  > accepted: 2026-12-24 Board test and the reviewer's probe for owner, opponent and spectator: equal lengths, no hidden id
- **Passes when:** the board test fails on the old code and passes on the fix, and the Coconut Madrigal Family test covers the count
  > accepted: 2026-12-24 with the source of 4af072e49 these fail, on b7061a092 they pass: a card played this turn stays counted once it is facedown in the inkwell; the Coconut Madrigal Family test is extra coverage and passes on both
- **Fails if:** a reader of these lists breaks on a nameless entry

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: with the source of 4af072e49 these fail, on b7061a092 they pass: a card played this turn stays counted (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: 7ab7cdfe4: project-board.ts (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1920 pass 0 fail, cards 12248 pass 0 fail, adapter 54 pass 0 fail, types/lint/format clean on b7061a092 (fivem) (2026-12-24)
