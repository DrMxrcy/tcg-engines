---
id: 311
title: Lorcana: the bot reads its real deck before a look at the top cards
type: bug
version: 0.8.5
status: done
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
- **Why:** The bot could answer the "may" together with the placement of cards it had not seen. The fix is the one of plan 288: the look must be shown first. A test for the bot was added with plan 312.

## ✅ Acceptance
- **Passes when:** the first answer does not depend on the deck order
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** before and after bot games are recorded and no game stalls
  > accepted: 2026-12-24 seeded bot games, v0.8.4 against the new code: 100 two-player, 40 four-player Coconut and 40 three-player Pod games on each side, all end with a winner, 0 issues, 0 refused bot moves; average actions 86.2 and 85.8, 191.2 and 195.4, 129.9 and 130.0
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** a bot stalls on an optional look

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 1 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
