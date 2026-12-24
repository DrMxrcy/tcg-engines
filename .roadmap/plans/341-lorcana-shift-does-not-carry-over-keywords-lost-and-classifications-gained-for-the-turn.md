---
id: 341
title: Lorcana: Shift does not carry over keywords lost and classifications gained for the turn
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 299
---

# 🐛 Plan 341: Lorcana: Shift does not carry over keywords lost and classifications gained for the turn
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the code, not reproduced. state/shift-stack.ts moves the temporary effects of the character shifted onto, but not temporaryLostKeywords, temporary classifications and temporaryKeywordPayloads. CR 8.10.5 has the shifted character keep the effects that apply.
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
