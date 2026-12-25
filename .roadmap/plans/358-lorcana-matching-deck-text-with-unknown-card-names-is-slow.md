---
id: 358
title: Lorcana: matching deck text with unknown card names is slow
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 358: Lorcana: matching deck text with unknown card names is slow
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured on fivem at ink/app 3682057ca: lorcana-cards/src/utils/deck-list-resolver.ts needs 39 ms for one unknown name, 1.8 s for 60 and 30.5 s for 1,000 (3,376 cards), because each unknown name is compared with every card.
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
