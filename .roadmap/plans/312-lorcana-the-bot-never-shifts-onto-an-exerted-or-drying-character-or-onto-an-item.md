---
id: 312
title: Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
type: bug
version: 0.8.5
status: done
created: 2026-12-24
bugsFound: 346, 355
---

# 🐛 Plan 312: Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 20 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. automation/planner.ts:2407-2425 offers only ready, dry characters as Shift targets.
- **Expected:** Every legal Shift is considered.
- **Repro steps:** A Shift card with only an exerted base in play; Posey - Vampire Potato with an item.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts enumeratePlayCostModes. The review also says ink drops are left out of the price check at :2400; check it here.
- **Why:** Only ready, dry characters were listed as Shift targets, and ink drops were left out of the price check.

## ✅ Acceptance
- **Passes when:** both shifts are offered and pass validation
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Passes when:** before and after bot games are recorded
  > accepted: 2026-12-24 seeded bot games, v0.8.4 against the new code: 100 two-player, 40 four-player Coconut and 40 three-player Pod games on each side, all end with a winner, 0 issues, 0 refused bot moves; average actions 86.2 and 85.8, 191.2 and 195.4, 129.9 and 130.0
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e
- **Fails if:** planning gets clearly slower on a full board

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bun test of the item's test files on fivem: 4 fail on the v0.8.4 code (24716f4c5), 45 pass and 0 fail at ink/app e78bcd69e (2026-12-24)
- [x] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
