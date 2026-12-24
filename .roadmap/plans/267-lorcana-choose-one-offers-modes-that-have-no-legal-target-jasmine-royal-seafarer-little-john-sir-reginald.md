---
id: 267
title: Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 267: Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found while fixing plan 249 step 9, reproduced with Jasmine. isEffectCurrentlyLegal in composed-effect-resolver.ts returns true for every effect type except discard, return, put-on-bottom, banish and pay-cost, so a mode such as "chosen opposing character gains Reckless" counts as legal with no opposing character. Its controller can pick it to avoid exerting or damaging their own character (CR 1.7.7). A "choose one" inside an optional or pay-cost is not checked in the bag either (Anna - Diplomatic Queen, banish with no damaged character: the ink is paid for nothing).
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
