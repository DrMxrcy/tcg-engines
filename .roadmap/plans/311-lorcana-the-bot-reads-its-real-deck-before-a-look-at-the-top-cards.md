---
id: 311
title: Lorcana: the bot reads its real deck before a look at the top cards
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 311: Lorcana: the bot reads its real deck before a look at the top cards
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 20 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. automation/planner.ts:680-695 takes the top cards from the deck when nothing was revealed yet. In the search bot the shuffled copies then refuse that answer (review), so it declines such triggers.
- **Expected:** The bot accepts first, sees the cards, and then places them.
- **Repro steps:** Judy Hopps (Coconut), Merlin - Squirrel or Gramma Tala with the fair setting: two deck orders must give the same first answer.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts:668-720, ismcts-policy.ts.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the first answer does not depend on the deck order
- **Passes when:** before and after bot games are recorded and no game stalls
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a bot stalls on an optional look

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
