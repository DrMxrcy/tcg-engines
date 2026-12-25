---
id: 383
title: Lorcana: the bot has no answer when declining Transport Pod is the only legal one
type: bug
version: 0.8.10
status: planned
created: 2026-12-25
---

# 🐛 Plan 383: Lorcana: the bot has no answer when declining Transport Pod is the only legal one
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: with Transport Pod (006/100) only declining is legal, and the planner lists nothing. Probably the same cause as plan 378 (Tuk Tuk).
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
