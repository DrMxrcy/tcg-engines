---
id: 288
title: Lorcana: a "you may" look at the deck accepts an answer sent before the cards are shown (Priscilla - Efficient Clerk, Cinderella - Unintentional Icon)
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 288: Lorcana: a "you may" look at the deck accepts an answer sent before the cards are shown (Priscilla - Efficient Clerk, Cinderella - Unintentional Icon)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 4 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. resolve-bag.ts:770 checks destinations only when the effect itself is a scry, not one inside "you may", a sequence or a choice. scry-effect.ts:721 then applies them without the minimum or the "looked at least" rule.
- **Expected:** Cards are placed only after they were shown, and every printed minimum holds.
- **Repro steps:** With one card in the deck, answer the trigger with resolveOptional true and destinations that ink that card.

## 🩺 Root Cause
- **Culprit:** resolve-bag.ts:770-795, composed-effect-resolver.ts:2871, and play-card.ts for the same input on a played card.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** early destinations are refused for a scry inside optional, sequence, choice and or, through resolveBag, resolveEffect and playCard
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the bot or the app can no longer answer a scry in one step where that is legal today

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
