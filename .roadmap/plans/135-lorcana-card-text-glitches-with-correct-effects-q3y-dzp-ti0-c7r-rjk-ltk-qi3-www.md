---
id: 135
title: Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 135: Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: text-only differences vs official text (Ward claim on set8-139, missing "0" set6-160, missing symbols set8-134/set10-095/set11-108, "{1}" set6-067, "Mei Lee" set13-002, enchanted text set11-228). Effects already match; low priority.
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
