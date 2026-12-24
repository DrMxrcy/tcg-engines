---
id: 354
title: Lorcana: a host clock that jumps far back charges nobody until it catches up
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 315
---

# 🐛 Plan 354: Lorcana: a host clock that jumps far back charges nobody until it catches up
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review, read in the code (time-control.ts:58, 214). After a jump of one hour back, no reserve is used and no timeout can happen for an hour. Moving the start back would instead charge the whole hour when the clock is corrected, so decide on a limit first.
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
