---
id: 222
title: Lorcana: a random discard from the opponent's hand can be undone after the card is seen
type: bug
version: 0.8.2
status: done
created: 2026-12-23
---

# 🐛 Plan 222: Lorcana: a random discard from the opponent's hand can be undone after the card is seen
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** After Lady Tremaine - Bitterly Jealous discards at random from the opponent's hand, canUndo is true and the undo puts the seen card back. Reproduced 2026-12-22.
- **Expected:** A random pick or a card leaving another player's hidden zone is an undo barrier.
- **Repro steps:** Activate THAT'S QUITE ENOUGH on a damaged character, then undo.
- **Repro test:** undo-random-discard-leak.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/007/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/discard-effect.ts:370
- **Why:** Neither the random API nor moveCard marks a barrier; only draw, mill, reveal, search, look and mulligan do. The app uses engine.canUndo as its exploit gate. Check return-random-from-inkwell-effect.ts:74 too.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-23 115-lady-tremaine-bitterly-jealous-undo.test.ts: canUndo is false after the random discard
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 four of its tests and the Dale - Mischievous Ranger undo test fail; at 72c02af5d they pass
- **Fails if:** an ordinary move without hidden information stops being undoable.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro test added; fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Mark a barrier on random picks and on moves out of another player's hidden zone.
  > evidence: 72c02af5d: barriers on random picks and on every move of a card the actor could not see to a zone where they can. Beyond the plan: facedown cards under a character (found by the verifier) and the deck top paid as a cost, Dale (found by the commit security review) (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)
