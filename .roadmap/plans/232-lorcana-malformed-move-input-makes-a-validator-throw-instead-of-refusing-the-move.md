---
id: 232
title: Lorcana: malformed move input makes a validator throw instead of refusing the move
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 c25335595: alterHand with 5 returns MALFORMED_MOVE_INPUT; a validator that throws returns VALIDATION_ERROR
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 malformed-move-input.test.ts: 3 fail on the old code, 3 pass on c25335595
- **Fails if:** a real programming error is hidden without a log.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduced: the mulligan with cardsToMulligan 5 threw out of processCommand, and quest accepted a nested id as far as the zone check (2026-12-24)
- [x] Step 2: Catch validator errors and return VALIDATION_ERROR; check for an array in alterHand.
  > evidence: c25335595: validateCommand catches and logs; every Lorcana move first checks that its id fields are ids or flat lists of ids, which covers the nested-id ruling. Self-review: spec and quality pass (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem on ink/app c25335595: engine 1891 pass 0 fail, cards 12050 pass 0 fail, adapter 52 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-23, agent):** 2026-12-23: scope addition from the push security review of ink/app 96f4c1640: ids sent as nested lists ([id] instead of id) still pass the card lookups, for example cardId: [id] with a deck-bottom Shift played from the discard can pay with itself. Refuse non-string card ids in cardId, exertTargets, deckBottomTargets and the other id lists at the start of move validation, instead of coercing them. Read in code, not reproduced; the app does not send such input.
- **Ruling (2026-12-24, agent):** A validator that throws now returns the code EXECUTION_ERROR with the error text, instead of looking like a refused move. The app already lists that code as an engine fault, so it logs it and hides the text from players. Fix in ink/app cf67e2114.
- **Ruling (2026-12-24, agent):** v0.8.3 release review: a move sent without a payload still threw before validation (playCard, activateAbility, resolveEffect). Fixed in ink/app 251c171ac, with a test that fails on 890e74980.
