---
id: 344
title: Lorcana: a static strength bonus that is dropped once is not given back in the same calculation
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 302
---

# 🐛 Plan 344: Lorcana: a static strength bonus that is dropped once is not given back in the same calculation
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the independent review of v0.8.5, not reproduced. rules/static-effect-registry.ts:635-646 drops a bonus when the strength falls under its threshold and never adds it again when a later bonus lifts the strength. No printed card that needs this was found.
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
