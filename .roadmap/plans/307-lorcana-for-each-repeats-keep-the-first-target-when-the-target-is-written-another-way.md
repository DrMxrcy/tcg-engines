---
id: 307
title: Lorcana: "for each" repeats keep the first target when the target is written another way
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 307: Lorcana: "for each" repeats keep the first target when the target is written another way
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. composed-effect-resolver.ts:3979 sees only selector "chosen", not "CHOSEN_" names or a target inside a wrapped effect. :2523 also drops the source ability of the repeat.
- **Expected:** Every repeat asks for its own target.
- **Repro steps:** List the cards with "for each" and such a target first; use each as a case.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts:2518-2538 and :3979 (58c9e6ad6).
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** every card found asks once per repeat
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** "for each" on one fixed target starts to ask again

## 🛠️ Checklist
- [ ] Step 1: Find the printed cards this reaches; if there are none, record that and keep only the guard
- [ ] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 3: Apply the fix
- [ ] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
