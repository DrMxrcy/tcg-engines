---
id: 234
title: Lorcana: the server move path accepts prevStateID and ignores it
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** callers that omit prevStateID are refused.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Compare it when it is given.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
