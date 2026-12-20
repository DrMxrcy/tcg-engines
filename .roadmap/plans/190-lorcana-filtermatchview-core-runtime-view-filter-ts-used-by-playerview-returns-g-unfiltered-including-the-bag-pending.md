---
id: 190
title: Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 190: Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-185 lane (pre-existing, upstream code): runtime-game/definition.ts playerView uses filterMatchView, which passes G through unchanged. Check first whether the app reads playerView state at all; projectLorcanaBoardView is the filtered path.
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
