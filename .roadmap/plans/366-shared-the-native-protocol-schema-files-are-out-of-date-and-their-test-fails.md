---
id: 366
title: Shared: the native protocol schema files are out of date and their test fails
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 366: Shared: the native protocol schema files are out of date and their test fails
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 324, the same before and after it: agnostic-simulator/packages/protocol src/native.test.ts "accepts portable examples and keeps generated schemas current" fails, because fixtures/native/*.schema.json do not match the source. scripts/export-native-schema.ts writes them again; check first which side is right.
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
