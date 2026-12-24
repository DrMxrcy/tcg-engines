---
id: 266
title: Lorcana: declining a chosen player's "you may" drops the later steps of the ability
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 266: Lorcana: declining a chosen player's "you may" drops the later steps of the ability
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.3 review of plan 231, with a mock card only: composed-effect-resolver.ts:1293-1323 does not pass afterDecline. No printed card has this shape.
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
