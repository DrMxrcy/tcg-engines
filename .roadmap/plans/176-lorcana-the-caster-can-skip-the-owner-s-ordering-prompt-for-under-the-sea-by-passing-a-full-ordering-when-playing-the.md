---
id: 176
title: Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
foundIn: 137
---

# 🐛 Plan 176: Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Security review of ink/app (BUG-137): maybeSuspendForTargetOrdering returns early when resolutionInput.targets holds an exact ordering, before checking who supplied it. With orderBy "owner", the caster (cardPlayed.playerId) can pre-supply the order in playCard and the owner never chooses. Fix: when orderBy is owner and the chooser is not the caster, ignore pre-supplied ordering unless it comes from the owner resuming the pending effect.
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
