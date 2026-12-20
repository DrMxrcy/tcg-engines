---
id: 173
title: Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 173: Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-141 lane: selection-context.ts buildPlayCardSelectionContext returns undefined for sameNameAsChosenCard filters.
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
