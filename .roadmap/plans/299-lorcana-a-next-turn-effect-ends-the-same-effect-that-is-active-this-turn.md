---
id: 299
title: Lorcana: a "next turn" effect ends the same effect that is active this turn
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 299: Lorcana: a "next turn" effect ends the same effect that is active this turn
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 18 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. effects/temporary-effects.ts keeps one start and one end per key. A grant for turn 2 replaces the start of a grant for turn 1 (:400-402, :466-468). The review reports the same in the restriction, ability and player maps.
- **Expected:** Both grants count, each in its own turns.
- **Repro steps:** Give a character "can't quest" for this turn and then for its next turn, in both orders.

## 🩺 Root Cause
- **Culprit:** temporary-effects.ts, five maps; keyword grants already keep separate intervals.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** both orders work for lost keywords, classifications, abilities, restrictions and player restrictions
- **Passes when:** an old saved game still loads
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an effect lasts longer than printed

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
