---
id: 232
title: Lorcana: malformed move input makes a validator throw instead of refusing the move
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 232: Lorcana: malformed move input makes a validator throw instead of refusing the move
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** alterHand throws a TypeError on a non-array input and the exception leaves processCommand. Traced, not run.
- **Expected:** The caller gets a failed result.
- **Repro steps:** Send alterHand with cardsToMulligan: 5.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/core/runtime/match-runtime.commands.ts:100
- **Why:** Validation runs before the try block. The app sanitizes this input.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a real programming error is hidden without a log.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Catch validator errors and return VALIDATION_ERROR; check for an array in alterHand.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures

## ⚖️ Rulings

- **Ruling (2026-12-23, agent):** 2026-12-23: scope addition from the push security review of ink/app 96f4c1640: ids sent as nested lists ([id] instead of id) still pass the card lookups, for example cardId: [id] with a deck-bottom Shift played from the discard can pay with itself. Refuse non-string card ids in cardId, exertTargets, deckBottomTargets and the other id lists at the start of move validation, instead of coercing them. Read in code, not reproduced; the app does not send such input.
