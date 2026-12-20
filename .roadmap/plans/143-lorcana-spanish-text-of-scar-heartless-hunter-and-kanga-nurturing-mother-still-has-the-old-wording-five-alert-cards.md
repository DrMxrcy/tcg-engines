---
id: 143
title: Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 143: Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.3.0 cards review: BUG-134 updated en only; es i18n for 006/021 Kanga ("elige un personaje tuyo...", no "otro") and 006/127 Scar ("DIENTES DESNUDOS", old text) contradict the official text (de/fr/it already correct). BUG-133 left missingTests: true on set10-142, set11-142, set11-180, set12-143, set12-178 though tests now exist. Also: data/inputs/lorcast-input.json and src/data/canonical-cards.json still carry the old Scar/Kanga text, so a card regeneration could revert BUG-132/134.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
