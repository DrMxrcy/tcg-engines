---
id: 261
title: Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 261: Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B6, reproduced. project-board.ts:333 treats every own zone as visible, the deck included (CR 7.2.2).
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
