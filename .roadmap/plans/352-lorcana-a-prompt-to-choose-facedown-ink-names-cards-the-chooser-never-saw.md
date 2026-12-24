---
id: 352
title: Lorcana: a prompt to choose facedown ink names cards the chooser never saw
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 330
---

# 🐛 Plan 352: Lorcana: a prompt to choose facedown ink names cards the chooser never saw
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code. The prompt lists the real card ids, so a client can name them. Example: Minnie Mouse - Urban Visionary, decline the look, then choose a card to return. Older than v0.8.5.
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
