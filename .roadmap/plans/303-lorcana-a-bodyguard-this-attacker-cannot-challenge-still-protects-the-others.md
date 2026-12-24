---
id: 303
title: Lorcana: a Bodyguard this attacker cannot challenge still protects the others
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 303: Lorcana: a Bodyguard this attacker cannot challenge still protects the others
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. challenge-rules.ts:636 asks whether the Bodyguard can be challenged without naming the attacker.
- **Expected:** A Bodyguard counts only if this attacker can challenge it (CR 8.3.3).
- **Repro steps:** An exerted Bodyguard with "can't be challenged by" a group the attacker belongs to, beside another exerted character.

## 🩺 Root Cause
- **Culprit:** runtime-moves/rules/challenge-rules.ts:636.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the other character can be challenged by that attacker and not by one the restriction does not cover
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a normal Bodyguard stops protecting

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
