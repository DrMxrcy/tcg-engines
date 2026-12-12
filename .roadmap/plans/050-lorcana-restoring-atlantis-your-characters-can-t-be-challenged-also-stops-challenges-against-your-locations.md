---
id: 50
title: Lorcana: Restoring Atlantis ("your characters can't be challenged") also stops challenges against your locations
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 50: Lorcana: Restoring Atlantis ("your characters can't be challenged") also stops challenges against your locations
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Restoring Atlantis ("Your characters can't be challenged until the start of your next turn") also stops challenges against your locations.
- **Expected:** Printed text and CR 6.4.2.1 example: only characters are protected; CR 4.6.8 characters can challenge locations.
- **Repro steps:** Audit `repro/moves/m2.test.ts`; `007/actions/201-restoring-atlantis.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/rules/challenge-rules.ts` cantBeChallenged (~381).
- **Why:** The player-level restriction was checked for every defender the player owns, locations included.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-50 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-50: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (80b4a1eda)
- **Fails if:** characters lose the protection, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Restoring Atlantis tests on 6de59de1: 2 pass 1 fail (canChallenge location Expected true Received false) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-restoring-atlantis-characters-only b928504fd: Restoring Atlantis 3 pass; 26 cant-be-challenged card files 84 pass; engine challenge 10 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the 5-line diff (spec + quality), no independent verifier (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 6.4.2.1 names this card: it covers characters, including ones played later; CR 4.6.8 locations can be challenged. The player-wide cant-be-challenged restriction is applied to every defender type.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/rules/challenge-rules.ts:379-393`, `restriction-effect.ts:41-84`; cards 007/201, 007/222 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m2.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** a location can be challenged while Restoring Atlantis is active
- **Passes when:** characters, including one played afterwards, cannot
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-restoring-atlantis-characters-only` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m2 KNOWN-FAIL BUG-50 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: player-level cant-be-challenged applied to locations; only Restoring Atlantis (+Enchanted) uses the player restriction (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-restoring-atlantis-characters-only`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-restoring-atlantis-characters-only b928504fd: Restoring Atlantis 3 pass; 26 cant-be-challenged card files 84 pass; engine challenge 10 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the 5-line diff (spec + quality), no independent verifier (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 80b4a1eda (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: challenge-rules cantBeChallenged applied the player-level "can't be challenged" restriction to every defender, locations included. Fix: the player-level check applies to characters only. Only Restoring Atlantis and its Enchanted print create that restriction; Winterspell and the 29 card-level/static users are unchanged. Open (not this item): automation/planner.ts isDefenderUnchallengeableForAttacker does not read temporaryPlayerRestrictions, so the bot may propose a challenge the engine refuses.
