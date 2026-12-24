---
id: 324
title: Shared: one storage error hides the saved replays until the page is reloaded
type: bug
version: 0.8.6
status: planned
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
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the second call lists the replays
- **Passes when:** built-in names are refused or stored safely
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the migration runs twice at the same time

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the suites of the package and of every importer are green on fivem
