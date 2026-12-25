---
id: 320
title: Shared: a crafted replay file can use up all memory on import
type: bug
version: 0.8.6
status: done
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
- **Why:** The archive reader trusted the sizes and offsets written in the file. An uncompressed entry was copied whole although it declared size 0, so the size limit never saw it, and every directory entry could copy the same bytes again.

## ✅ Acceptance
- **Passes when:** both files give ReplayArchiveError and little memory is used
  > accepted: 2026-12-24 the crafted files give ReplayArchiveError and less than 2 MB is copied for 200 entries on 1 MB (replay-library.test.ts)
- **Passes when:** replays exported today still import
  > accepted: 2026-12-24 the tests that export and import a replay again pass, also with a crafted file that is valid
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 new tests fail on the old code, simulator-runtime 53 pass, 0 fail on the fix
- **Fails if:** another game's replays stop importing

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: replay-library.test.ts "crafted ZIP files": wrong size, 200 entries on the same bytes, offsets past the end and the same file twice all fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commits 4d5e6d3ca and 31221947e; simulator-runtime 53 pass, 0 fail (9 failed before). The second entry of the same file was found by the independent review (2026-12-24)
- [x] Step 3: Verify the suites of the package and of every importer are green on fivem
  > evidence: simulator-runtime 53 pass. Importers give the same result before and after: simulator-ui 393 pass and the 1 known failure (BUG-368), simulator-presentation 19, naruto 44. The multi-game simulator tests time out and the riftbound tabletop tests fail on the box with and without the change, so they prove nothing (2026-12-24)
