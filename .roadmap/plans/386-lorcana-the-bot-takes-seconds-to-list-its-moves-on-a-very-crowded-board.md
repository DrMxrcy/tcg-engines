---
id: 386
title: Lorcana: the bot takes seconds to list its moves on a very crowded board
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 386: Lorcana: the bot takes seconds to list its moves on a very crowded board
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.10, loaded test box: Painting the Roses Red took 6 to 9 s with 30 characters a side, and a board with Sherwood Forest - Outlaw Hideaway and 14 a side 5 to 10 s. About the same on d908535f0. Transport Pod or Tuk Tuk with everybody at the only location takes 0.3 s with 20 characters and 2.5 s with 45 (new in v0.8.10, before that there was no answer).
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
