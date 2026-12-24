---
id: 296
title: Lorcana: an activated ability accepts a choose-one mode that does not exist
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 353
---

# 🐛 Plan 296: Lorcana: an activated ability accepts a choose-one mode that does not exist
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 17 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. activate-ability.ts:930-935 falls back to the whole effect when choiceIndex is out of range and never refuses it. play-card.ts:2093 checks only a top-level "choice", not "or" or a nested one.
- **Expected:** A mode that is not printed or not legal is refused.
- **Repro steps:** Activate Hidden Trap or MegaBot with choiceIndex 99, then a played card with a nested choice.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts validate, play-card.ts:2091-2117.
- **Why:** An ability used the whole effect when the mode was out of range, and a played card checked only a choice at the top. The independent review also found that a mode sent ahead for a later choice did nothing when it was illegal there; the player is now asked again.

## ✅ Acceptance
- **Passes when:** out-of-range, negative and illegal modes are refused for activated abilities and for choice, or and nested choices on played cards
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 7 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 7 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a mode chosen later at a prompt is asked for too early

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 7 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 7 fail on the v0.8.4 code (24716f4c5), 9 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
