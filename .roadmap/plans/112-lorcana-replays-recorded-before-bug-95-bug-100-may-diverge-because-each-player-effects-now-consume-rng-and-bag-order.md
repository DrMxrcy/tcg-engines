---
id: 112
title: Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 100
---

# 🐛 Plan 112: Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: plan 100 Symptom notes shuffle-into-deck and return-random-from-inkwell consume RNG active-first; BUG-100 reorders bag insertion for five more effects. No step covers it. Check whether app restore is snapshot-only or logs are keyed to the engine pin; ties into CHORE-75 replay coverage.
- **Expected:** We know whether the app restores games from snapshots or replays command logs across engine pins; if logs replay across pins, the active-player-first ordering (BUG-95/BUG-100) is either versioned or proven harmless by a test that replays a pre-change log.
- **Repro steps:** Check the app restore path read-only (project-ink save/restore code); if it replays logs, record a pre-BUG-95 log with EACH_PLAYER shuffle/return-random and replay it on ink/app.

## 🩺 Root Cause
- **Culprit:** Each-player resolution order changed RNG and bag-insertion order (BUG-95 resolvePlayerTargets, BUG-100 resolvePlayersActiveFirst).
- **Why:** Replay determinism depends on identical RNG draw order.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 restore path known: snapshot + tail replay across pins; divergence documented by test and handed to the app (note); verifier PARTIAL low -> exact-outcome assertion added
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 test fails on upstream engine (not.toEqual), passes on new code incl. exact outcome
- **Fails if:** restore of existing saved games breaks, or a fix changes resolution order again.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: app read (project-ink, read-only): recovery replays up to 19 tail moves on the current engine; retry + counterfactual replay finished games under any older pin (recovery.ts:274/367/399, create-retry-game.ts, counterfactual.ts:546); engine test on upstream 6de59de1c: player-two-active replay passes moves but zones differ (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: test 1e7b84b9c (stack c859c33ae): each-player-replay-compat.test.ts pins P1-active equality, P2-active divergence + exact new outcome; upstream engine 1 pass 1 fail, new 2 pass 0 fail; no engine source change (old order must not return, CR 6.7.5). App follow-up: .roadmap/notes/2026-12-19-bug-112-replay-across-pins.md (pin-stamp checkpoints) (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 4cc74c68d (pre-amend): check-types 3 pkgs 0, engine 1573 pass 1 fail, cards 11027 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; amended c859c33ae test-only: focused 9 pass 0 fail, engine check-types 0; amendment self-reviewed by parent (2026-12-19)

## ⚖️ Rulings

- **Ruling (2026-12-19, engine-coder):** v0.3.0 review: BUG-112 resolved as documented-and-handed-off, not versioned in the engine. The divergence of pre-BUG-95/BUG-100 replays with player two active is pinned by each-player-replay-compat.test.ts and the app is told (note 2026-12-19-bug-112-replay-across-pins.md: stamp the engine pin on checkpoints; retry/counterfactual unprotected). Engine-side replay versioning is left to the app's pin stamping.
