---
id: 320
title: Shared: a crafted replay file can use up all memory on import
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
---

# 🐛 Plan 320: Shared: a crafted replay file can use up all memory on import
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 11 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. agnostic-simulator/packages/simulator-runtime/src/replay-library.ts:405-438: an uncompressed entry is copied without comparing its two sizes, many entries can point at the same bytes, and offsets are not checked.
- **Expected:** A bad file gives the normal archive error.
- **Repro steps:** Many uncompressed entries that declare size 0; a directory offset past the end.

## 🩺 Root Cause
- **Culprit:** replay-library.ts unzipReplay.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** both files give ReplayArchiveError and little memory is used
- **Passes when:** replays exported today still import
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** another game's replays stop importing

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the suites of the package and of every importer are green on fivem
