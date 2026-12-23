---
id: 253
title: Lorcana: a filtered player view still carries the match seed and draw count
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 253: Lorcana: a filtered player view still carries the match seed and draw count
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** filterRandom (core/runtime/view-filter.ts:290) and core/runtime/security.ts:349 copy random.seed and random.draws into player and spectator views, so a client could predict every shuffle and random pick. Found by the automated commit security review of plan 228, read in code, not run. The app is not exposed: hidden-info.ts deletes ctx.random for every viewer. Older than v0.8.2.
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
