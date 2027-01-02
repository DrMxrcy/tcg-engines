---
id: 420
title: Lorcana simulator: two tests of the e2e page helper fail since the harness path changed
type: bug
version: 0.9.1
status: done
created: 2027-01-01
---

# 🐛 Plan 420: Lorcana simulator: two tests of the e2e page helper fail since the harness path changed
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** bun test ./e2e/support/lorcana-simulator-pom.test.ts in lorcana-simulator: 0 pass, 2 fail on e4e76d80b, c51dac4fb and af0d73ad2. The test file is the same on d908535f0, where it was not run. buildLorcanaHarnessPath no longer returns a path that starts with /test?, and the browser route parser finds no fixtureId. The package's own test script only covers src, so no suite run showed it.
- **Expected:** the two tests pass: the path starts with `/tests/test?` and the route parser reads the fixture and the view back.
- **Repro steps:** `bun test ./e2e/support/lorcana-simulator-pom.test.ts` in `lorcana-simulator`.

## 🩺 Root Cause
- **Culprit:** `e2e/support/lorcana-simulator-pom.test.ts`, not the helper.
- **Why:** the harness page is `src/routes/tests/test`, so `/tests/test?` is right and the expected `/test?` is old. `resolveBrowserRouteState` became async and the test did not await it. The "Browser Harness" link on the developer page still pointed at the old `/test`.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2027-01-02 page helper test passes in the simulator run
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-02 2 fail before, 0 fail after
- **Fails if:** the helper opens another page than before, or a simulator test fails.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: bun test ./e2e/support/lorcana-simulator-pom.test.ts: 2 fail before (the test existed) (2027-01-02)
- [x] Step 2: Apply the fix
  > evidence: 490d66d9a: the test expects /tests/test? and awaits the route state; the developer page link follows (2027-01-02)
- [x] Step 3: Verify suite is green
  > evidence: on 12308678c: engine 2259 pass / 1 skip / 0 fail, cards 12568 pass / 0 fail, simulator 1621 pass / 9 skip / 0 fail (387 files), type checks 0 errors, 240 random real-card games without a fault, bot games 240/96/96 (2/3/4 seats) all with a winner; the page helper test is one of the 387 files (2027-01-02)
