---
id: 269
title: Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 269: Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 007-126. With 2 items in discard and 7 ink she is played for 9 without Shift. The text says "using her Shift ability". Cause: 126-belle-mechanic-extraordinaire.ts:60-70 is a plain cost reduction.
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
