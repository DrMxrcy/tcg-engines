---
id: 245
title: Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 245: Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The set 2 printing lacks Hunny; both set 9 printings have it. No official source found yet.
- **Expected:** Both printings follow the current official text.
- **Repro steps:** Compare 002/059 with 009/041 and 009/227.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/002/characters/059-*
- **Why:** Unknown until an official source settles it. Close without a change if none exists.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the trait is changed without a source.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Find the official text, then align the printings.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
