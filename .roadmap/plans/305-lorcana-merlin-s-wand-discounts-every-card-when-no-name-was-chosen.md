---
id: 305
title: Lorcana: Merlin's Wand discounts every card when no name was chosen
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 305: Lorcana: Merlin's Wand discounts every card when no name was chosen
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. cost-reduction-effect.ts:124-160 stores the discount with no name when the chosen-card name list is empty, and a discount with no name fits any card.
- **Expected:** No chosen name, no discount.
- **Repro steps:** Resolve the wand so that no card name is found, then price another card.

## 🩺 Root Cause
- **Culprit:** action-effects/cost-reduction-effect.ts:124-160 (059163204).
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** no discount is stored in that case and plan 257 keeps working
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a discount that is meant for any card is lost

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
