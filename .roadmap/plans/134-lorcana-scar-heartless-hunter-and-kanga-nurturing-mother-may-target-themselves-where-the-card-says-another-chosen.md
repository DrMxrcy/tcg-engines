---
id: 134
title: Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 134: Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: LorcanaJSON (and Lorcast for Scar's challenge promo) read "another chosen character" for Scar TEETH AND AMBITIONS second target (set6-127 tUE, 2uW) and Kanga (set6-021 jsu); engine allows the first target / Kanga herself. Settle from the official card text before fixing.
- **Expected:** Scar - Heartless Hunter's TEETH AND AMBITIONS second target and Kanga - Nurturing Mother's target are "another chosen character" (CR 6.1.6): neither the source nor the first target can be chosen.
- **Repro steps:** Scar: choose own character then Scar himself as the second target; Kanga: choose Kanga herself. Today both are accepted.

## 🩺 Root Cause
- **Culprit:** 006/characters/127 (and p2-014 promo) second target lacks excludeSelf/requireDifferentTargets; 006/characters/021 Kanga uses CHOSEN_CHARACTER_OF_YOURS.
- **Why:** Imported from Lorcast text that drops "another"; official text (LorcanaJSON, card images, de/fr/it i18n) has it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 Scar cannot pick himself or the first target as 2nd target; Kanga cannot pick herself; lone Kanga does nothing, no stall
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old 8 fail / fix 17 pass
- **Fails if:** Teeth and Ambitions (action) or other Scar/Kanga printings change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: old cards + new tests: 9 pass 8 fail (Scar self as 2nd target, same target twice, Kanga self) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: f8933b030: Scar 2nd target excludeSelf + requireDifferentTargets (tUE + 2uW), Kanga ANOTHER_CHOSEN_CHARACTER_OF_YOURS, official ability name/text; 17 pass 0 fail (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 8a9d358dc (207b5cfe5 + 3 picks): check-types 3 pkgs 0; engine 1587 pass 1 fail, cards 11053 pass 7 fail, 0 new; clean combined: 0 new vs upstream; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED (official LorcanaJSON text fetched, CR 6.1.6) (2026-12-19)
