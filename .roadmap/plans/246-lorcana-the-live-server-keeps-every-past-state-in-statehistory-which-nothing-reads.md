---
id: 246
title: Lorcana: the live server keeps every past state in stateHistory, which nothing reads
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** undo or move history changes.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Remove stateHistory or keep the last few entries.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
