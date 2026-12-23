---
id: 222
title: Lorcana: a random discard from the opponent's hand can be undone after the card is seen
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 222: Lorcana: a random discard from the opponent's hand can be undone after the card is seen
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** After Lady Tremaine - Bitterly Jealous discards at random from the opponent's hand, canUndo is true and the undo puts the seen card back. Reproduced 2026-12-22.
- **Expected:** A random pick or a card leaving another player's hidden zone is an undo barrier.
- **Repro steps:** Activate THAT'S QUITE ENOUGH on a damaged character, then undo.
- **Repro test:** undo-random-discard-leak.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/007/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/discard-effect.ts:370
- **Why:** Neither the random API nor moveCard marks a barrier; only draw, mill, reveal, search, look and mulligan do. The app uses engine.canUndo as its exploit gate. Check return-random-from-inkwell-effect.ts:74 too.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an ordinary move without hidden information stops being undoable.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Mark a barrier on random picks and on moves out of another player's hidden zone.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
