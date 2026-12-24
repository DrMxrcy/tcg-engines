---
id: 306
title: Lorcana: Maleficent & Diablo - Evil Incarnate is not offered her ink Shift with fewer than five characters in the discard
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 306: Lorcana: Maleficent & Diablo - Evil Incarnate is not offered her ink Shift with fewer than five characters in the discard
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 21 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. play-card.ts:1557-1575 checks only the five-characters cost when the move is offered, with no fallback to the ink cost.
- **Expected:** Shift 5 is offered whenever its ink can be paid.
- **Repro steps:** Enough ink, a legal character to shift onto and four characters in the discard.

## 🩺 Root Cause
- **Culprit:** runtime-moves/moves/core/play-card.ts:1557-1575.
- **Why:** The move was offered on the five-character cost alone without counting the characters, and the bot planner never planned that cost.

## ✅ Acceptance
- **Passes when:** Shift is offered and works with ink, and with five characters both costs work
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 11 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 11 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** Shift is offered when neither cost can be paid

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 11 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 3 fail on the v0.8.4 code (24716f4c5), 11 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
