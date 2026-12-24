---
id: 240
title: Lorcana: the deck validator accepts unknown cards and negative quantities
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 240: Lorcana: the deck validator accepts unknown cards and negative quantities
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** 60 unknown IDs pass, and 8 copies plus -4 pass the copy limit. Coconut singleton also misses spelling variants. Traced, not run.
- **Expected:** Unknown cards and quantities that are not positive whole numbers are errors.
- **Repro steps:** Validate such decks.

## 🩺 Root Cause
- **Culprit:** lorcana-types/src/decks/validate-deck.ts:390, :495, :797
- **Why:** Unknown cards are skipped and quantities are never checked. The app does not use this validator.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 60 unknown IDs and 8 copies plus -4 are both refused.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the validate-deck tests fail on the old package (6 failures) and pass on 15b0a9ea3.
- **Fails if:** a legal deck is refused.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the validate-deck tests fail on the old package (6 failures) and pass on 15b0a9ea3. (2026-12-24)
- [x] Step 2: Add an unknown-card rule, a quantity check and normalized names for Coconut.
  > evidence: Unknown cards, quantity checks and normalized Coconut names were added; legal decks still pass. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Unknown cards are reported under the existing CARD_SET rule rather than a new rule kind, so consumers that switch on the kind keep working.
