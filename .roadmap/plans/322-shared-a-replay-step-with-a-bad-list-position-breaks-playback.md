---
id: 322
title: Shared: a replay step with a bad list position breaks playback
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
---

# 🐛 Plan 322: Shared: a replay step with a bad list position breaks playback
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 15 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. game-page-contract/src/replay-materializer.ts:82 accepts any whole number, also negative, huge or from an empty name. :13 and replay-playback.ts:78 keep a cursor that is not a number.
- **Expected:** A bad position gives the normal patch error and the cursor is always a valid step.
- **Repro steps:** Replace position 1000000000, position -1 and an empty position; seek to NaN.

## 🩺 Root Cause
- **Culprit:** replay-materializer.ts mutatePointer and readPointer, replay-playback.ts seek.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** every case is refused, and the old "length" patches still work
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an old recording no longer plays

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the suites of the package and of every importer are green on fivem
