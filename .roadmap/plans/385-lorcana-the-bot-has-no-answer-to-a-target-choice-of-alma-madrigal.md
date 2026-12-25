---
id: 385
title: Lorcana: the bot has no answer to a target choice of Alma Madrigal
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 385: Lorcana: the bot has no answer to a target choice of Alma Madrigal
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Random real-card games on d908535f0 (game 1025, 4 players): Alma Madrigal (012/45) waits for a target choice, the planner lists no answer and passTurn is refused.
- **Expected:** The bot moves the damage of one of its damaged characters.
- **Repro steps:** answerable-prompts.test.ts, "a move of damage among more characters than it looks at".

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, buildTargetVariants
- **Why:** Same as 377: the 8 best targets were all on one side.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Alma Madrigal among 24 characters moves the damage of the damaged one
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
