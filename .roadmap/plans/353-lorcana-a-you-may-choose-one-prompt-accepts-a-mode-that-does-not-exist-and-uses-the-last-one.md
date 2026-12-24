---
id: 353
title: Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 296
---

# 🐛 Plan 353: Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (resolve-effect.ts:985, composed-effect-resolver.ts:2369). Example: Simba - Fighting Prince with choiceIndex 9. Older than v0.8.5.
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
