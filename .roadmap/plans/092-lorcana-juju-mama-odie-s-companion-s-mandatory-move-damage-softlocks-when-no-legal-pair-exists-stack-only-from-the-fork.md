---
id: 92
title: Lorcana: Juju - Mama Odie's Companion's mandatory move-damage softlocks when no legal pair exists (stack only, from the fork PR #1 damage-move-sides validator)
type: bug
version: 0.1.3
status: planned
created: 2026-12-17
foundIn: 16
---

# 🐛 Plan 92: Lorcana: Juju - Mama Odie's Companion's mandatory move-damage softlocks when no legal pair exists (stack only, from the fork PR #1 damage-move-sides validator)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** Fuzz seed 124 on ink/app 0036b8df8: Juju BEES' KNEES (mandatory) with player one holding no characters; the only planner candidate is rejected ('Choose a character to move damage from and a legal character to move it to'), resolveBag with no targets opens a min-2 target selection nobody can fill, targets [] rejected RESOLVE_BAG_TARGETS_REQUIRED. Human cannot resolve either. Upstream 6de59de1 does not softlock (own-own pair accepted). orderDamageMoveTargetVariants (stack planner.ts:1368-1420) keeps illegal pairs; hasUnfillableChosenSlot only runs for optional effects. Expected: fizzle per CR 1.2.3/6.1.2 and the planner offers the empty answer; test must assert no pending effect left. Draft planner half: fivem:~/bug72-stack-orderdamage.patch. Maybe also Alma Madrigal - Heart of the Family.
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
