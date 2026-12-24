---
id: 278
title: Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 278: Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data) at ink/app 890e74980. Read the card text and the rule again before fixing. Read only, not run: 006-141 and 008-095 let you decline a mandatory effect; 005-135 limits "chosen character here" to your own characters.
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
