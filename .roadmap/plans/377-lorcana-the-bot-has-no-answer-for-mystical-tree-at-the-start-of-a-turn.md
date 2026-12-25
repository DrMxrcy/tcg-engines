---
id: 377
title: Lorcana: the bot has no answer for Mystical Tree at the start of a turn
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 377: Lorcana: the bot has no answer for Mystical Tree at the start of a turn
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: Mystical Tree (006/69) waits in the beginning phase with 33 legal answers, the planner lists none and passTurn is refused. Same on 2c87370d2. The app builds its decision options from the planner.
- **Expected:** Whoever is asked something is offered at least one answer the rules accept.
- **Repro steps:** answerable-prompts.test.ts, "the move of damage of Mystical Tree among many characters": 12 characters on each side, one of them damaged at Mystical Tree.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, buildTargetVariants
- **Why:** The planner looks at the 8 best targets only. With many characters those 8 can all be on one side, so no pair from one side to the other is among them.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Mystical Tree test with 12 characters a side: the damage moves
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-25 answerable-prompts.test.ts: 0/5 on d908535f0, 6/6 now
- **Fails if:** any suite failure, an offered answer that the play itself refuses, or a hidden card named by an answer

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: answerable-prompts.test.ts: 0/5 on d908535f0, 6/6 now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: answerable-prompts.test.ts: 0/5 on d908535f0, 6/6 now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: answerable-prompts.test.ts: 0/5 on d908535f0, 6/6 now; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
