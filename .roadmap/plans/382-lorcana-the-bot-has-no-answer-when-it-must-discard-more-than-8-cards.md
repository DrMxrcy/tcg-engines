---
id: 382
title: Lorcana: the bot has no answer when it must discard more than 8 cards
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 382: Lorcana: the bot has no answer when it must discard more than 8 cards
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: Goliath - Clan Leader (010/173) asks for 10 of 12 or 12 of 14 cards and Prince John's Mirror (005/98) for 10 of 13, and the planner lists nothing. Older than v0.8.9's last commits. Probable cause, not confirmed: the target pool is cut to 8 cards, fewer than the prompt needs.
- **Expected:** The bot can discard any number of cards.
- **Repro steps:** answerable-prompts.test.ts, "a discard of more cards than it looks at": Goliath and Prince John's Mirror with 13 cards in hand.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, buildTargetVariants
- **Why:** The planner kept 8 cards to choose from while 10 or 11 had to be chosen.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Goliath and Prince John's Mirror with 13 cards, Goliath with 45: answered at once, with up to 70 discards that keep the most expensive cards (aedd75d77: engine 2124/0, cards 12373/0, simulator 1623/0, sweep 11130 starts 0 stuck, 566 random games 0 reports)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 answerable-prompts.test.ts: fails on d908535f0, passes now
- **Fails if:** any suite failure, an offered answer that the play itself refuses, or a hidden card named by an answer

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: answerable-prompts.test.ts: fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: answerable-prompts.test.ts: fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: answerable-prompts.test.ts: fails on d908535f0, passes now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
