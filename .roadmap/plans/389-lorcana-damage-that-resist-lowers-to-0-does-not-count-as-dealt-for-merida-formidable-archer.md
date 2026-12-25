---
id: 389
title: Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 389: Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Reproduced on ink/app aedd75d77: an action deals 1 damage to an opposing character with Resist +1 while Merida - Formidable Archer is in play; the character ends with 0 damage, so Steady Aim did not trigger. CR 1.9.5 (rules 2.2.0) says the damage is still dealt and gives this very card as its example. applyDamage in deal-damage-effect.ts stops before the event when the damage is 0, and a test in 191-merida-formidable-archer.test.ts pins the wrong result. Check the other cards that trigger on dealing damage; 'is dealt damage' and 'takes damage' triggers must stay as they are unless the rules say otherwise.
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
