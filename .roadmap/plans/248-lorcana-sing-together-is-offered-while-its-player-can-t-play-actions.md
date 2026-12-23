---
id: 248
title: Lorcana: Sing Together is offered while its player can't play actions
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 248: Lorcana: Sing Together is offered while its player can't play actions
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The song is listed, then should be refused. Listing traced, refusal not run.
- **Expected:** A song that can't be played is not offered.
- **Repro steps:** List moves with a Sing Together song under Pete - Games Referee.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/lorcana-engine-base.ts:5848
- **Why:** The option uses singer values only, without validation.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a legal Sing Together disappears.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Validate one concrete singer set before offering it.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
