---
id: 243
title: Lorcana: Sir Pellinore gives Support to himself and Elisa Maza may count herself
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 243: Lorcana: Sir Pellinore gives Support to himself and Elisa Maza may count herself
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Both cards say "other characters" but the encoding includes the card itself. Data confirmed; Elisa's result is not run.
- **Expected:** Only other characters count.
- **Repro steps:** Sir Pellinore - Seasoned Knight; Elisa Maza - Intrepid Investigator with +1 strength and one other character with 5.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/008/characters/154-sir-pellinore-seasoned-knight.ts and 010/characters/122-elisa-maza-intrepid-investigator.ts
- **Why:** Wrong target owner and a missing excludeSelf.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** other printings differ from the fixed card.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Use YOUR_OTHER_CHARACTERS and excludeSelf: true.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
