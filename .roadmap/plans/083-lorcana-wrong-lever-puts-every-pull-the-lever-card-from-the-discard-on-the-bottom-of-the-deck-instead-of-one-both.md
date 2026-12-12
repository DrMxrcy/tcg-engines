---
id: 83
title: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 83: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Mode 2 uses put-on-bottom count "all": with two Pull the Lever! in the discard both go to the deck. Printed: "Put a Pull the Lever! card from your discard pile on the bottom of your deck to put chosen character on the bottom of their owner's deck." Probe: chore-37-probes/slice-2/c.test.ts (Wrong Lever! > probe: printed 'a Pull the Lever! card'): expected deck 4, received 5.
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
