---
id: 304
title: Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 304: Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. target-analysis.ts:296-320 refuses any selection with a character that is not a forced one, even when John Smith is chosen too.
- **Expected:** Settle from the card text and rulings; if he is chosen, other choices are free.
- **Repro steps:** An effect that chooses two characters: choose John Smith and another.

## 🩺 Root Cause
- **Culprit:** targeting/runtime/target-analysis.ts validateForcedEffectTargetSelection.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** John Smith plus another is accepted, another alone is refused
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** he can be left out when he could be chosen

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
