---
id: 410
title: Lorcana: a revealed character is played without the question to enter exerted
type: bug
version: 0.8.12
status: planned
created: 2026-12-31
---

# 🐛 Plan 410: Lorcana: a revealed character is played without the question to enter exerted
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: Kristoff's Lute or Dash Parr reveals a character with Bodyguard or Merida - Wisp Conjurer. The engine accepts enterPlayExerted, but the prompt does not say that the choice exists, so a screen does not ask. The same in v0.8.10.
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
