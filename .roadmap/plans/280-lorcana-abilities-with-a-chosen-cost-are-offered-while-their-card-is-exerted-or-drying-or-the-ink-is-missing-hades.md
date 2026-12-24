---
id: 280
title: Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 280: Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. The player picks the cost and is then refused (CR 4.4.2, 1.5.3). Also Half Hexwell Crown and Madam Mim - Truly Marvelous. activate-ability.ts:1077-1120 checks the cost selection before the ink, exert and drying check at 1123, and lorcana-engine-base.ts:406-414 treats ABILITY_COST_SELECTION_MISSING as discoverable.
- **Expected:** An ability whose own ink or exert cost cannot be paid is not offered (CR 4.4.2).
- **Repro steps:** Hades - Double Dealer exerted or drying, with another character in play: getAvailableMoves lists him.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts, validate
- **Why:** It asked for the chosen part of the cost first, and that answer counts as "can be used".

## ✅ Acceptance
- **Passes when:** Hades is offered when ready and dry, and not offered when exerted or drying
  > accepted: 2026-12-24 bun test hades-double: all pass at 093946f45
- **Passes when:** the new Hades test fails on the old code and passes on the fix
  > accepted: 2026-12-24 old code: expected false got true for exerted Hades; passes with the fix
- **Fails if:** an ability that can be paid is no longer offered

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: test in 074-hades-double-dealer (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 093946f45 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1910/0, cards 12135/0, server adapter 54/0, types 0 on fivem at 266acd8db (2026-12-24)
