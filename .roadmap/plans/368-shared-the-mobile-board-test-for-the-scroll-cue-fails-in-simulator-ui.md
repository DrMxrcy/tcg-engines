---
id: 368
title: Shared: the mobile board test for the scroll cue fails in simulator-ui
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 368: Shared: the mobile board test for the scroll cue fails in simulator-ui
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while running the importers of the shared packages for v0.8.6, the same before and after: one of 394 simulator-ui tests fails (MobilePortraitBoard, scroll cue). The cause is not known.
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
