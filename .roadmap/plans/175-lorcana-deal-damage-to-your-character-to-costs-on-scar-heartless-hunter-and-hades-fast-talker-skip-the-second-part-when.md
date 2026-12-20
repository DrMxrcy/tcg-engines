---
id: 175
title: Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 175: Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-171 lane: the cards use conditional if-you-do after the first deal-damage; deal-damage counts as done only when damage was dealt (deal-damage-effect.ts:275). A "to" cost is paid even when Resist reduces it (Azurite Sea set notes, Teeth and Ambitions FAQ 2; CR 6.1.5.1). Cards: 006/127, 006/p2-014, 007/052. Same fix shape as plan 171.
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
