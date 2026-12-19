---
id: 131
title: Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
foundIn: 99
---

# 🐛 Plan 131: Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-109 executor: in a 3-player game the EACH_OPPONENT any-number discard prompts only the first opponent after it answers; reproduces on the old code with no targets. Multiplayer (pods) gap.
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
