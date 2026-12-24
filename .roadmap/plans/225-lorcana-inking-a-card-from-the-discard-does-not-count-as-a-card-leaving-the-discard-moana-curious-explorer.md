---
id: 225
title: Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)
type: bug
version: 0.8.2
status: done
created: 2026-12-23
bugsFound: 255
---

# 🐛 Plan 225: Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Kristoff - Icy Explorer does not draw and Anna - Soothing Sister's Shift 0 is refused. Reproduced 2026-12-22.
- **Expected:** The turn action records the discard exit and fires leave-discard triggers.
- **Repro steps:** With Moana in play, ink a card from the discard.
- **Repro test:** ink-from-discard-leave-discard.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/011/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/moves/core/resources.ts:106-143
- **Why:** The move emits only the ink event. put-into-inkwell-effect.ts:152 does both steps. The app server forwards the move; whether its UI offers it was not confirmed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-23 155-moana-curious-explorer-leave-discard.test.ts: Kristoff draws and Anna gains Shift 0
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 both tests fail; at f369e6b2f they pass
- **Fails if:** inking from the hand fires leave-discard.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro test added; fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Call recordDiscardExitThisTurn and emit leave-discard when the source is the discard.
  > evidence: f369e6b2f: the ink turn action records the discard exit and emits leave-discard (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)
