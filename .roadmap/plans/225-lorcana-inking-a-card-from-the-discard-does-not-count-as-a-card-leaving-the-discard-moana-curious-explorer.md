---
id: 225
title: Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 225: Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Kristoff - Icy Explorer does not draw and Anna - Soothing Sister's Shift 0 is refused. Reproduced 2026-12-22.
- **Expected:** The turn action records the discard exit and fires leave-discard triggers.
- **Repro steps:** With Moana in play, ink a card from the discard.
- **Repro test:** ink-from-discard-leave-discard.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/011/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/moves/core/resources.ts:106-143
- **Why:** The move emits only the ink event. put-into-inkwell-effect.ts:152 does both steps. The app server forwards the move; whether its UI offers it was not confirmed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** inking from the hand fires leave-discard.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Call recordDiscardExitThisTurn and emit leave-discard when the source is the discard.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
