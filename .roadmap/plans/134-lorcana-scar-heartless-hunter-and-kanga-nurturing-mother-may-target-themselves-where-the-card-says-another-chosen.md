---
id: 134
title: Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 134: Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: LorcanaJSON (and Lorcast for Scar's challenge promo) read "another chosen character" for Scar TEETH AND AMBITIONS second target (set6-127 tUE, 2uW) and Kanga (set6-021 jsu); engine allows the first target / Kanga herself. Settle from the official card text before fixing.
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
