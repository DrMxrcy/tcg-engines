---
id: 282
title: Lorcana: MegaBot can be chosen as its own target
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 282: Lorcana: MegaBot can be chosen as its own target
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. LOW. activate with choiceIndex 0 and MegaBot as target: validate accepts it, execute fails with EXECUTION_ERROR and the state is unchanged. The bot also produces such pairs. activate-ability.ts:1165 checks targets while MegaBot is still in play, but the banish is paid first (CR 4.4.3.4, 4.4.4).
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
