---
id: 345
title: Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 290
---

# 🐛 Plan 345: Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the independent review of v0.8.5, not reproduced. lorcana-simulator game-context.svelte.ts:6466-6474 still shows the choosing opponent as able to act while the engine refuses the move until the controller has picked (CR 7.7.4).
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
