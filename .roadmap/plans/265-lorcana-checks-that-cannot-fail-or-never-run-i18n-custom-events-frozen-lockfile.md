---
id: 265
title: Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 265: Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. "Checks that do not check": exit code commented out, i18n:check failing on fr, de, it and pt-br {playerId}, a script for a missing file, unpinned pnpm dlx, unfrozen CI install, workspace overrides not applied.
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
