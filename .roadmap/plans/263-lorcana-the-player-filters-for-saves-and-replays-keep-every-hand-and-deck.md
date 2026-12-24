---
id: 263
title: Lorcana: the player filters for saves and replays keep every hand and deck
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 263: Lorcana: the player filters for saves and replays keep every hand and deck
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B8, read only, no caller found. persistence.ts:325 and replay.ts:298 ignore the player and return initialState and steps unfiltered.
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
