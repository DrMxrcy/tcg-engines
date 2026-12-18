---
id: 98
title: Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden
type: bug
version: 0.2.0
status: planned
created: 2026-12-18
foundIn: 74
---

# 🐛 Plan 98: Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R5): lorcana-engine-base.ts ~5007-5016 validates readyItemIds.slice(0, 4) only; if those four fail validation but another four would pass, the play is not listed. Sacrifice and put-on-deck-bottom paths iterate every candidate.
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
