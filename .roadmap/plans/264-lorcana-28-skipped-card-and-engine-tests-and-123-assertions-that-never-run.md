---
id: 264
title: Lorcana: 28 skipped card and engine tests and 123 assertions that never run
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 264: Lorcana: 28 skipped card and engine tests and 123 assertions that never run
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. "Tests that cannot fail". Rewrite the stale ones and enable the rest; one skip hid the Maleficent - Formidable Queen bug.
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
