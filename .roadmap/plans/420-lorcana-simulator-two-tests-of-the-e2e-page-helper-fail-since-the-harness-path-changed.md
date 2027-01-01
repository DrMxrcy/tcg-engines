---
id: 420
title: Lorcana simulator: two tests of the e2e page helper fail since the harness path changed
type: bug
version: 1.0.0
status: planned
created: 2027-01-01
---

# 🐛 Plan 420: Lorcana simulator: two tests of the e2e page helper fail since the harness path changed
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** bun test ./e2e/support/lorcana-simulator-pom.test.ts in lorcana-simulator: 0 pass, 2 fail on e4e76d80b, c51dac4fb and af0d73ad2. The test file is the same on d908535f0, where it was not run. buildLorcanaHarnessPath no longer returns a path that starts with /test?, and the browser route parser finds no fixtureId. The package's own test script only covers src, so no suite run showed it.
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
