---
id: 280
title: Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 280: Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. The player picks the cost and is then refused (CR 4.4.2, 1.5.3). Also Half Hexwell Crown and Madam Mim - Truly Marvelous. activate-ability.ts:1077-1120 checks the cost selection before the ink, exert and drying check at 1123, and lorcana-engine-base.ts:406-414 treats ABILITY_COST_SELECTION_MISSING as discoverable.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
