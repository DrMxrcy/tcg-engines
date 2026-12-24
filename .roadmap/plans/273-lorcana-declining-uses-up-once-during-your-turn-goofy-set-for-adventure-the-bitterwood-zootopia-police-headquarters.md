---
id: 273
title: Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 273: Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. CR 6.1.13.2. 009-074, 010-135, 010-203, 012-079 use first-time-each-turn, and triggered-abilities/index.ts:1299 counts occurrences, not full resolutions.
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
