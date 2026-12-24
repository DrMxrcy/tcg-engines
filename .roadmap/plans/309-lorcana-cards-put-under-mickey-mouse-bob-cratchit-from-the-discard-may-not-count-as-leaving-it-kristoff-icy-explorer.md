---
id: 309
title: Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 309: Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. move-cards-from-under-effect.ts:239-249 moves cards already in the discard without recording that they left it, unlike the paths fixed in plan 255.
- **Expected:** "A card leaves your discard" triggers.
- **Repro steps:** Kristoff in play, then Bob Cratchit's ability moves cards from the discard.

## 🩺 Root Cause
- **Culprit:** action-effects/move-cards-from-under-effect.ts:235-250.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** Kristoff triggers, once or per card as printed
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** cards that never reached the discard also trigger

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
