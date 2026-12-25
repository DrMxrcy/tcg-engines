---
id: 367
title: Shared: a deleted old replay comes back when the page is loaded again
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 367: Shared: a deleted old replay comes back when the page is loaded again
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 324, read in the code: simulator-runtime/src/replay-library.ts migrateLegacyDatabase copies every old save again on each page load, so a replay the player deleted comes back and savedAt is set to now. Within one page load plan 324 fixed it. Older than v0.8.6.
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
