---
id: 383
title: Lorcana: the bot has no answer when declining Transport Pod is the only legal one
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 383: Lorcana: the bot has no answer when declining Transport Pod is the only legal one
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: with Transport Pod (006/100) only declining is legal, and the planner lists nothing. Probably the same cause as plan 378 (Tuk Tuk).
- **Expected:** The bot declines when nobody can be moved.
- **Repro steps:** answerable-prompts.test.ts, "a move to a location when everybody is there already".

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, enumerateResolveEffectCandidates
- **Why:** Same as 378: only a no is accepted at the target choice and the planner never tried it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Transport Pod with everybody there: the bot declines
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
