---
id: 106
title: Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 101
---

# 🐛 Plan 106: Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: file mode 100755 on a .ts file since c56be0f56; would ship in upstream PRs.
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
