---
id: 292
title: Lorcana: a shuffle can be undone
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 292: Lorcana: a shuffle can be undone
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 22 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. match-runtime.utils.ts:199 passes the raw random source to the zone operations, so shuffle and shuffleBottom set no undo barrier.
- **Expected:** A move that shuffled a deck cannot be undone.
- **Repro steps:** Resolve an effect that only shuffles, then ask canUndo. Repeat with a faceup top card.

## 🩺 Root Cause
- **Culprit:** match-runtime.utils.ts:194-199, zone-operations.ts shuffle and shuffleBottom.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** shuffle and shuffleBottom both block undo
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the same seed gives a different shuffle than before

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
