---
id: 312
title: Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 312: Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 20 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. automation/planner.ts:2407-2425 offers only ready, dry characters as Shift targets.
- **Expected:** Every legal Shift is considered.
- **Repro steps:** A Shift card with only an exerted base in play; Posey - Vampire Potato with an item.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts enumeratePlayCostModes. The review also says ink drops are left out of the price check at :2400; check it here.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** both shifts are offered and pass validation
- **Passes when:** before and after bot games are recorded
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** planning gets clearly slower on a full board

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
