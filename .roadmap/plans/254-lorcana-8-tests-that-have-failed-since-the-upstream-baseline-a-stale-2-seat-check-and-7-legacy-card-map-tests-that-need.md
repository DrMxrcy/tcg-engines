---
id: 254
title: Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have
type: bug
version: 0.8.3
status: planned
created: 2026-12-24
---

# 🐛 Plan 254: Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** definition.test.ts expects 3 seats to be refused, although 3-4 seats are supported since v0.5.0. generate-legacy-card-map.test.ts reads a sibling lorcanito checkout and audit inventory files that the public export does not contain. Owner, 2026-12-24: known failures are to be fixed, in shared code too.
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
