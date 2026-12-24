---
id: 243
title: Lorcana: Sir Pellinore gives Support to himself and Elisa Maza may count herself
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 Pellinore has no Support of his own, and Elisa at 5+ strength with one other character at 5+ keeps her printed lore.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 both tests fail on the old cards and pass on 5bce5ea6d.
- **Fails if:** other printings differ from the fixed card.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: both tests fail on the old cards and pass on 5bce5ea6d. (2026-12-24)
- [x] Step 2: Use YOUR_OTHER_CHARACTERS and excludeSelf: true.
  > evidence: Targets now say other characters; the Fabled and enchanted printings share the same encoding. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Correction to the step 2 evidence: each of the two cards has only one printing in the catalogue, so there is no other printing to compare.
