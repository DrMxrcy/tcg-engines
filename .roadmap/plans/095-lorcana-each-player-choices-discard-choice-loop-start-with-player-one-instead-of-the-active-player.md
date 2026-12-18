---
id: 95
title: Lorcana: each-player choices (discard-choice loop) start with player one instead of the active player
type: bug
version: 0.1.2
status: done
created: 2026-12-18
foundIn: 93
bugsFound: 100
---

# 🐛 Plan 95: Lorcana: each-player choices (discard-choice loop) start with player one instead of the active player
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-93: the each-player discard loop iterates playerIds order (target-resolver.ts:1481); with player two active, player_one still chooses first. Unverified against the Comprehensive Rules (active player then turn order for simultaneous choices?) — confirm the rule before fixing; may be not-a-bug.
- **Expected:** CR 6.7.5: when several players act because of one resolving effect, the active player goes first, then the others in turn order.
- **Repro steps:** With player two active, resolve Search for Clues, Friar Tuck - Priest of Nottingham or Baloo - Carefree Bear (discard mode); the first pending discard-choice is player one's on upstream 6de59de1c.

## 🩺 Root Cause
- **Culprit:** `lorcana-engine/src/targeting/runtime/target-resolver.ts` `resolvePlayerTargets` (`each-player`, `each-opponent`).
- **Why:** It returned players in seat (`playerIds`) order, and the per-player loops follow that order. Fix: `orderPlayersFromActive` rotates the list to start at the turn owner (`turnOwnerId`/`otp`, stable while a choice is pending); `opponent`, `chosen` and the draw/mill/lore switches are unchanged.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 Search for Clues, Friar Tuck, Baloo - Carefree Bear with player two active: first pending chooserId player_two, then player_one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 target-resolver.ts at 6de59de1c: 3 new tests fail (Expected player_two, Received player_one), 10/3; with fix 13/0
- **Fails if:** a non-choice simultaneous effect, the BUG-93 discard tests or the suites/fuzz regress.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3 new chooser-order tests fail on upstream 6de59de1c (10 pass / 3 fail) (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: 90812f33b: orderPlayersFromActive in target-resolver.ts for each-player/each-opponent; 13/0 (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix 90812f33b (branch fix/lorcana-each-player-active-first, from 6de59de1c): engine 1371/2, cards 0 new vs upstream; tsc 3/3 ok. Stack ink/app 6c28013d0: engine 1525/1, cards 11008/7, 0 new vs 6ee720a8a; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** CR 6.7.5: when several players act because of one resolving effect, the active player performs their part first, then the others in turn order. each-player/each-opponent selectors now start at the turn owner.
