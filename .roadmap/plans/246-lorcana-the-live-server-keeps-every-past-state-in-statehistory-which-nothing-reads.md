---
id: 246
title: Lorcana: the live server keeps every past state in stateHistory, which nothing reads
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 246: Lorcana: the live server keeps every past state in stateHistory, which nothing reads
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Memory grows with every move. Traced, not measured.
- **Expected:** Memory for past states is bounded.
- **Repro steps:** Play a long game and inspect stateHistory.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/core/engine/server-engine.ts:124, :849
- **Why:** The array is only written to. moveHistory is uncapped too, but the app reads it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 after eight turns the live server holds no past match states.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 server-engine-memory.test.ts fails on the old engine and passes on 292d73c44.
- **Fails if:** undo or move history changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: server-engine-memory.test.ts fails on the old engine and passes on 292d73c44. (2026-12-24)
- [x] Step 2: Remove stateHistory or keep the last few entries.
  > evidence: stateHistory and its unused type were removed. Undo and move history tests pass unchanged. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
