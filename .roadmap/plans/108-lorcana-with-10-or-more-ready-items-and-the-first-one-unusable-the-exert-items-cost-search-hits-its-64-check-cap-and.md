---
id: 108
title: Lorcana: with 10 or more ready items and the first one unusable, the exert-items cost search hits its 64-check cap and still hides a legal play
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 98
---

# 🐛 Plan 108: Lorcana: with 10 or more ready items and the first one unusable, the exert-items cost search hits its 64-check cap and still hides a legal play
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: canPayExertItemsCost (lorcana-engine-base.ts:439-459) enumerates lexicographically; the first C(9,3)=84 combinations all contain item 0, so 64 checks all fail. Also: no test counts validations on the valid common path; doc comment says id order, actual order is play-zone order.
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
