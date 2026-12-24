---
id: 275
title: Lorcana: Belle's Favorite Book can banish itself as its own cost
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 275: Lorcana: Belle's Favorite Book can banish itself as its own cost
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 008-179 says "one of your other items"; 179 lacks banishItemTarget: "another", which activate-ability.ts:383 supports.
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
