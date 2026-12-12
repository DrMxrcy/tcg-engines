---
id: 87
title: Lorcana: a card put into the inkwell from play by an effect is not counted as inked this turn (Chicha - Dedicated Mother and "second card inked" checks)
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 87: Lorcana: a card put into the inkwell from play by an effect is not counted as inked this turn (Chicha - Dedicated Mother and "second card inked" checks)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** put-into-inkwell-effect.ts isFromPlay branch emits the ink event but never calls recordCardPutIntoInkwellThisTurn, so cards-inked stays 1. Printed (Chicha P2 challenge, ONE ON THE WAY): "if it's the second card you've put into your inkwell this turn, you may draw a card". Probe: chore-37-probes/slice-6/p6-ink-move-misc.test.ts (second card put into the inkwell FROM PLAY by an effect): expected hand +1, received 0; from-discard control draws. Affects every effect that inks a card from play (Let It Go, Hide Away, ...).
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
