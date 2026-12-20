---
id: 196
title: Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 196: Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the FEAT-145 review: with real seats each opponent's window now runs to the controller's next turn (effect-registry until-start-of-next-turn), not each owner's next turn as printed. 2-player identical either way. Same class: three cards with duration "next-turn" whose text says "their/its next turn" (Heffalumps and Woozles and 2 others, from the FEAT-147 lane). Also: gain-keyword, lose-keyword, modify-stat, grant-ability and property-modification effects inside for-each-opponent may still pass the narrowed 2-seat list to the window math (restriction-effect fixed in FEAT-145), and the player-target branch of restriction-effect.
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
