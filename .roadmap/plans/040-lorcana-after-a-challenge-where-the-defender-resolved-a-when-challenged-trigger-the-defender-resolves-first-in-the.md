---
id: 40
title: Lorcana: after a challenge where the defender resolved a "when challenged" trigger, the defender resolves first in the after-challenge bag
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 40: Lorcana: after a challenge where the defender resolved a "when challenged" trigger, the defender resolves first in the after-challenge bag
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** After a challenge where the defender resolved a "when challenged" trigger, the defender also resolves first in the after-challenge bag.
- **Expected:** CR 7.7.4.2: the active player resolves their triggered abilities first; the bag then passes in turn order (CR 7.7.4.4).
- **Repro steps:** Audit `repro/triggers/t1.test.ts`; engine test `runtime-moves/moves/core/challenge-after-challenge-bag-order.test.ts` (5 cases incl. the lethal-damage sweep, a target-choice suspension and attacker + defender declaration triggers).

## 🩺 Root Cause
- **Culprit:** `getNextBagResolver` (`triggered-abilities/index.ts` ~2450) falls back to `framework.state.currentPlayer`, the priority holder snapshot of the current move.
- **Why:** The challenge continues inside the defender's resolve move, so a fresh after-challenge bag started with the defender.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-40 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-40: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (ad85e4b6c)
- **Fails if:** a challenge without declaration triggers changes its resolution order, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: challenge-after-challenge-bag-order.test.ts on 6de59de1: 1 pass / 4 fail (Expected player_one, Received player_two); audit t1 KNOWN-FAIL BUG-40 (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-after-challenge-bag-active-player-first c23e92aa7: new file 5 pass; engine challenge/resolution/triggered/lethal-sweep 288 pass 0 fail; 28 challenged cards 70 pass; tsc 0/0; verifier PARTIAL (sweep path) -> fixed, sweep test fails on the first fix and passes now (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1376 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 7.7.4.2: the active player resolves their triggered abilities first. The priority holder stays on the defender after its declaration trigger, and the after-challenge bag is built before priority returns to the turn player.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/resolution/resolve-bag.ts:389-419`, `runtime-moves/moves/core/challenge.ts:481-503`, `triggered-abilities/index.ts:2481` (high-risk: shared bag) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t1.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** after the defender resolves a "whenever challenged" trigger and both sides get banish triggers, only the active player may resolve next
- **Passes when:** control: without the challenged trigger, ordering is unchanged
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-after-challenge-bag-active-player-first` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: t1 KNOWN-FAIL BUG-40 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: fresh-bag start player = move-time priority snapshot; fixed by anchoring the bag on the attacker (turn player) before challenge damage in continuePendingChallengeResolution; 28 challenged-trigger card files pass (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-after-challenge-bag-active-player-first`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-after-challenge-bag-active-player-first c23e92aa7: new file 5 pass; engine challenge/resolution/triggered/lethal-sweep 288 pass 0 fail; 28 challenged cards 70 pass; tsc 0/0; verifier PARTIAL (sweep path) -> fixed, sweep test fails on the first fix and passes now (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1376 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as ad85e4b6c (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: getNextBagResolver falls back to the move-time priority snapshot, so a fresh bag built inside a non-active player's move starts with that player. Fix narrowed to the challenge path (anchor on the attacker before damage, incl. the lethal sweep flush). Open: the general case (any fresh bag inside a non-active player's move) is a separate bug to file after this item closes.
