---
id: 340
title: Lorcana: the test client reports success when a move fails while it executes
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
foundIn: 331
---

# 🐛 Plan 340: Lorcana: the test client reports success when a move fails while it executes
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. A move that passes validation and then fails on execution returns success: true from the multiplayer test client, so a test can pass on a move that did nothing.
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
