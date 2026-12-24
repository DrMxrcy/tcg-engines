---
id: 296
title: Lorcana: an activated ability accepts a choose-one mode that does not exist
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 296: Lorcana: an activated ability accepts a choose-one mode that does not exist
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. activate-ability.ts:930-935 falls back to the whole effect when choiceIndex is out of range and never refuses it. play-card.ts:2093 checks only a top-level "choice", not "or" or a nested one.
- **Expected:** A mode that is not printed or not legal is refused.
- **Repro steps:** Activate Hidden Trap or MegaBot with choiceIndex 99, then a played card with a nested choice.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts validate, play-card.ts:2091-2117.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** out-of-range, negative and illegal modes are refused for activated abilities and for choice, or and nested choices on played cards
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a mode chosen later at a prompt is asked for too early

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
