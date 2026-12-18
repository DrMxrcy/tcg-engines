---
id: 95
title: Lorcana: each-player choices (discard-choice loop) start with player one instead of the active player
type: bug
version: 0.1.2
status: planned
created: 2026-12-18
foundIn: 93
---

# 🐛 Plan 95: Lorcana: each-player choices (discard-choice loop) start with player one instead of the active player
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-93: the each-player discard loop iterates playerIds order (target-resolver.ts:1481); with player two active, player_one still chooses first. Unverified against the Comprehensive Rules (active player then turn order for simultaneous choices?) — confirm the rule before fixing; may be not-a-bug.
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
