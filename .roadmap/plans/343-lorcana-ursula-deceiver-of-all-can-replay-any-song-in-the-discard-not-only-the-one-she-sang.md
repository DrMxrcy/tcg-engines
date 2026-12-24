---
id: 343
title: Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
foundIn: 288
---

# 🐛 Plan 343: Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the card data (003/091 and 212), not reproduced. The text says "play that song again"; the filter accepts every song in the discard.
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
