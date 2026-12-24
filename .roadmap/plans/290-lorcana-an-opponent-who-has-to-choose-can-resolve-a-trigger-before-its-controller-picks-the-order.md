---
id: 290
title: Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 290: Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 6 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. resolve-bag.ts:717-722 skips the resolver check for a player who must choose for an item, and :1329 then stores that item's controller as the last resolver.
- **Expected:** The active resolver picks the order of their own triggers; in a 3 or 4 player game nobody else moves the turn to resolve (CR 8.7).
- **Repro steps:** Two players: player one has two triggers, one making player two discard; player two answers theirs first. Then the 3-player case with items of two controllers.

## 🩺 Root Cause
- **Culprit:** resolve-bag.ts isDirectBagChooser, and getNextBagResolver in triggered-abilities/index.ts:2621.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** a chooser cannot act before the controller selected that item
- **Passes when:** the last resolver does not change out of order with three players
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a trigger whose opponent must choose can no longer be resolved, or a game stalls

## 🛠️ Checklist
- [ ] Step 1: Settle the CR 8.7 order and how a controller hands an item to its chooser. The review's fix (only the last item) may block a legal choice
- [ ] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 3: Apply the fix
- [ ] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
