---
id: 295
title: Lorcana: the check on which card an effect may play can be skipped
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 295: Lorcana: the check on which card an effect may play can be skipped
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. play-card-effect.ts:672 accepts everything when the effect targets a player (The Return of Hercules). activate-ability.ts:1204 skips the check when any costs entry is sent, even an unknown one. No call from playCard was found.
- **Expected:** A card the effect cannot play is refused before costs are paid.
- **Repro steps:** The Return of Hercules with an illegal card; an ability sent with an unknown costs key; a song or action that plays an illegal card.

## 🩺 Root Cause
- **Culprit:** play-card-effect.ts:662-675, activate-ability.ts:1204-1209, play-card.ts validate.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the three repro moves are refused with the state unchanged
- **Passes when:** unknown costs keys are refused
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an ability with a real chosen cost is refused (Vine Pod)

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
