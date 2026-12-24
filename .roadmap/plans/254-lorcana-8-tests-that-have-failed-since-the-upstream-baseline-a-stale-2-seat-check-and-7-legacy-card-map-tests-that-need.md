---
id: 254
title: Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have
type: bug
version: 0.8.3
status: done
created: 2026-12-24
---

# 🐛 Plan 254: Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** definition.test.ts expects 3 seats to be refused, although 3-4 seats are supported since v0.5.0. generate-legacy-card-map.test.ts reads a sibling lorcanito checkout and audit inventory files that the public export does not contain. Owner, 2026-12-24: known failures are to be fixed, in shared code too.
- **Expected:** The tests describe what the engine supports today and need no files from outside this repository.
- **Repro steps:** Run the engine and card suites on any commit up to a9f70f0f2.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-game/definition.test.ts:74 and lorcana-cards/scripts/__tests__/generate-legacy-card-map.test.ts
- **Why:** The tests are out of date, the engine is right. 3-4 seats were added without updating the first; the others were written for the private monorepo.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 fivem, ink/app fc559e28b: engine 1880 pass 0 fail, cards 12050 pass 0 fail, adapter 52 pass 0 fail
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 All 8 failed on a9f70f0f2 (engine 1879/1, cards 12044/7, same box); all pass on fc559e28b. The tests were the defect, so no engine code changed
- **Fails if:** a test is skipped or loosened instead of asserting the current behaviour.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: The 8 existing tests are the reproduction: they fail on a9f70f0f2 (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: fc559e28b: seat test follows 2-4 seats, map tests create their own files in a temporary directory (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem on fc559e28b: engine 1880/0, cards 12050/0, adapter 52/0, types 0 errors, format and lint clean (2026-12-24)
