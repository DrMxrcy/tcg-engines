---
id: 112
title: Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 100
---

# 🐛 Plan 112: Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: plan 100 Symptom notes shuffle-into-deck and return-random-from-inkwell consume RNG active-first; BUG-100 reorders bag insertion for five more effects. No step covers it. Check whether app restore is snapshot-only or logs are keyed to the engine pin; ties into CHORE-75 replay coverage.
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
