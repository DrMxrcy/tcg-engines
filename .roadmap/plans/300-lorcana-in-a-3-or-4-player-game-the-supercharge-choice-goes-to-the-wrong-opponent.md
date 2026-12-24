---
id: 300
title: Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 300: Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:2737 names every other player "OPPONENT", so the seat that gained the drop is lost.
- **Expected:** The player who gets the ink drop makes the choice and gets the result.
- **Repro steps:** Three players: an effect of player one gives player three an ink drop they can replace.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts:2737-2787.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** player three gets the prompt and the card or drop, also when every opponent gains one
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the two-player game changes

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
