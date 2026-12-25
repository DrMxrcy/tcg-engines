---
id: 378
title: Lorcana: the bot has no answer when declining Tuk Tuk is the only legal one
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 378: Lorcana: the bot has no answer when declining Tuk Tuk is the only legal one
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9: with Tuk Tuk - Lively Partner (009/129) the only legal answer is to decline, and the planner lists nothing. Same on 2c87370d2.
- **Expected:** The bot declines when no move is possible.
- **Repro steps:** answerable-prompts.test.ts, "the move of Tuk Tuk when the other character is there already".

## 🩺 Root Cause
- **Culprit:** automation/planner.ts, enumerateResolveEffectCandidates
- **Why:** After the yes, the only other character is at the only location. No target is legal and only a no is accepted, which the planner never tried for a pending target choice.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-25 Tuk Tuk test: the bot declines and play goes on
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
