---
id: 240
title: Lorcana: the deck validator accepts unknown cards and negative quantities
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a legal deck is refused.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Add an unknown-card rule, a quantity check and normalized names for Coconut.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
