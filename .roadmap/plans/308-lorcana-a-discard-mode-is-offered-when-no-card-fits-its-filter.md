---
id: 308
title: Lorcana: a discard mode is offered when no card fits its filter
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 308: Lorcana: a discard mode is offered when no card fits its filter
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. discard-option-legality.ts:42-47 ignores a filter written with a type, such as "is a song", and :95-108 ignore the card type "song".
- **Expected:** The mode is legal only if a card that fits can be discarded, as discard-effect.ts decides.
- **Repro steps:** Find a choose-one card that discards a song and offer it to a hand with none.

## 🩺 Root Cause
- **Culprit:** action-effects/discard-option-legality.ts:41-110.
- **Why:** The offer used its own copy of the filter rules, which ignored typed filters and the card type "song". Both now use one rule.

## ✅ Acceptance
- **Passes when:** the offer and the resolution agree for each filter form
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a legal discard mode disappears

## 🛠️ Checklist
- [x] Step 1: Find the printed cards this reaches
  > evidence: rg over the card files: 20 cards have a choose-one with a discard, for example The Queen - Conceited Ruler and Sprout - Experiment 509 (2026-12-24)
- [x] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 12 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
