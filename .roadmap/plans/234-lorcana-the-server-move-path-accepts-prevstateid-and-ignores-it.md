---
id: 234
title: Lorcana: the server move path accepts prevStateID and ignores it
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 234: Lorcana: the server move path accepts prevStateID and ignores it
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** A stale command is applied to the current state. Traced, not run.
- **Expected:** A given prevStateID that does not match is refused as STALE_STATE.
- **Repro steps:** Send a move with an old prevStateID to LorcanaServer.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/lorcana-server.ts:400
- **Why:** executeMoveViaEngine never reads the field.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 a move sent with an old prevStateID is refused with STALE_STATE.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the stale-command test fails on the old server and passes on a9e71dde7; a move without prevStateID still works.
- **Fails if:** callers that omit prevStateID are refused.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the stale-command test fails on the old server and passes on a9e71dde7; a move without prevStateID still works. (2026-12-24)
- [x] Step 2: Compare it when it is given.
  > evidence: executeMoveViaEngine compares prevStateID when it is given. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
