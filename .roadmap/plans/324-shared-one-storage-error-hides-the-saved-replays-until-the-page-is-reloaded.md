---
id: 324
title: Shared: one storage error hides the saved replays until the page is reloaded
type: bug
version: 0.8.6
status: done
created: 2026-12-24
---

# 🐛 Plan 324: Shared: one storage error hides the saved replays until the page is reloaded
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 24 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. simulator-runtime/src/replay-library.ts:183 keeps a failed migration for good. The review also reports unguarded names in protocol/src/presentation.ts:105-141.
- **Expected:** The next call tries again, and one bad old database does not hide the rest.
- **Repro steps:** Fail the first migration and list the replays twice; merge a record named "__proto__".

## 🩺 Root Cause
- **Culprit:** replay-library.ts migrateLegacyBrowserReplays, presentation.ts mergePresentationRecords.
- **Why:** The promise of the first copy was kept also when it failed, so every later call got the same error. One failing database stopped the loop. Presentation names were looked up on a plain object, so names every object has were taken as stored records.

## ✅ Acceptance
- **Passes when:** the second call lists the replays
  > accepted: 2026-12-24 the test "lists the replays on the call after a failed migration" passes
- **Passes when:** built-in names are refused or stored safely
  > accepted: 2026-12-24 the test "stores names every object has, and refuses __proto__" passes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the new tests fail on the old code and pass on the fix
- **Fails if:** the migration runs twice at the same time

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: replay-library.test.ts "old saves after a storage error" and presentation.test.ts fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commits 02259ebef, 312e23571 and 31221947e; simulator-runtime 53 pass. The independent review found that a deleted replay came back within the same page load; fixed with a test (2026-12-24)
- [x] Step 3: Verify the suites of the package and of every importer are green on fivem
  > evidence: simulator-runtime 53 pass. protocol passes except its schema test, which fails with and without the change (BUG-366). Importers give the same result before and after (2026-12-24)
