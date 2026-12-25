---
id: 367
title: Shared: a deleted old replay comes back when the page is loaded again
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 367: Shared: a deleted old replay comes back when the page is loaded again
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 324, read in the code: simulator-runtime/src/replay-library.ts migrateLegacyDatabase copies every old save again on each page load, so a replay the player deleted comes back and savedAt is set to now. Within one page load plan 324 fixed it. Older than v0.8.6.
- **Expected:** An old saved replay is copied once, and stays deleted once deleted.
- **Repro steps:** List the saved replays, delete one, load the page again: it is back, and every savedAt is new.

## 🩺 Root Cause
- **Culprit:** packages/simulator-runtime/src/replay-library.ts, migrateLegacyDatabase.
- **Why:** What was copied was only remembered in memory. Now the keys are also kept in localStorage; without it the old behaviour stays. Users who have copies already get them once more, since nothing was recorded before.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 replay-library.test.ts: a deleted old save stays deleted and the others keep their entry after a reload
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 fails before (54 pass, 1 fail), 55 pass after
- **Fails if:** a save that failed counts as copied, or blocked storage stops the copy

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fails before (54 pass, 1 fail), 55 pass after (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: replay-library.test.ts: a deleted old save stays deleted and the others keep their entry after a reload (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem: simulator-runtime 55 pass, simulator-ui 395, protocol 118, 0 fail, 0 type errors; review of 367 by an independent verifier, 366 and 368 self-review only (2026-12-24)
