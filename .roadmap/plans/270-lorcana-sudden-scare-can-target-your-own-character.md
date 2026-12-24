---
id: 270
title: Lorcana: Sudden Scare can target your own character
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 270: Lorcana: Sudden Scare can target your own character
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 010-164 says "chosen opposing character"; 164-sudden-scare.ts:39 uses CHOSEN_CHARACTER.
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
