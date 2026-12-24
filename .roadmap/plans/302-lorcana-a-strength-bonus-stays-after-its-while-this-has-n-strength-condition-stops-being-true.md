---
id: 302
title: Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 302: Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. rules/static-effect-registry.ts:614 only adds a bonus on the second pass; it never removes one the first pass gave from the base strength.
- **Expected:** The bonus depends on the current strength.
- **Repro steps:** Reduce a character below its printed threshold.

## 🩺 Root Cause
- **Culprit:** static-effect-registry.ts:578-665.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the bonus goes and comes back with the strength
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** two characters that depend on each other never settle

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
