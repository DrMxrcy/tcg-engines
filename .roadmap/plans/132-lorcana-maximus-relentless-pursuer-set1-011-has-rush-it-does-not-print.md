---
id: 132
title: Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 132: Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: the card file abilities start with rush; LorcanaJSON and Lorcast list no keyword and the engine's own card text shows only HORSE KICK. It can challenge the turn it is played.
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
