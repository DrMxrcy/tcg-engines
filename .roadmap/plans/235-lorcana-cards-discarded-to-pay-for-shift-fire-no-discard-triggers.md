---
id: 235
title: Lorcana: cards discarded to pay for Shift fire no discard triggers
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 235: Lorcana: cards discarded to pay for Shift fire no discard triggers
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Sheriff of Nottingham - Corrupt Official does not trigger on a Shift discard. Traced, not run.
- **Expected:** The payment queues a discard event per card, as ability costs do.
- **Repro steps:** Shift Flotsam & Jetsam - Entangling Eels with Sheriff in play.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/moves/core/play-card.ts:2393
- **Why:** A bare moveCard pays the cost. The app cannot pay this cost today.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 Shift with Flotsam & Jetsam fires Sheriff of Nottingham once per discarded card.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the test in 044-flotsam-jetsam finds 0 triggers instead of 2 on the old engine and passes on 4756d2ceb.
- **Fails if:** the event fires twice.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the test in 044-flotsam-jetsam finds 0 triggers instead of 2 on the old engine and passes on 4756d2ceb. (2026-12-24)
- [x] Step 2: Snapshot trigger candidates and queue discard as activate-ability.ts:1320 does.
  > evidence: Shift and activated abilities now share discardCardsAsCost, so the event fires once per card. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
