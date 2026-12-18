---
id: 99
title: Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player
type: bug
version: 0.2.0
status: planned
created: 2026-12-18
foundIn: 76
---

# 🐛 Plan 99: Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R9, latent): resolve-effect.ts ~1362-1368 sets targetSelectionResolved on a shared input read by composed-effect-resolver.ts:3233; unreachable today (every DISCARDED_COUNT card targets CONTROLLER: Desperate Plan, Geppetto).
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
