---
id: 54
title: Lorcana: a ready Bodyguard is ignored when the attacker can challenge ready characters (Namaari - Morning Mist and kin)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 54: Lorcana: a ready Bodyguard is ignored when the attacker can challenge ready characters (Namaari - Morning Mist and kin)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** A ready Bodyguard is ignored when the attacker can challenge ready characters (Namaari - Morning Mist): the attacker may challenge another exerted character instead.
- **Expected:** CR 8.3.3: an opponent choosing one of your characters to challenge must choose a Bodyguard character if able.
- **Repro steps:** Audit `repro/moves/m9.test.ts`; `002/characters/189-namaari-morning-mist.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/rules/challenge-rules.ts` getBodyguardCandidatesForOwner (~598).
- **Why:** Only exerted Bodyguards counted as required targets.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-54 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-54: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (1e28ef642)
- **Fails if:** an attacker without a ready-challenge grant is forced onto a ready Bodyguard, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Namaari tests on 6de59de1: 6 pass 1 fail (canChallenge exerted other Expected false Received true) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-bodyguard-ready-vs-can-challenge-ready ffe329bd6: Namaari 7 pass; 107 Bodyguard/ready-challenge card files 553 pass; engine 167 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the 6-line diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 8.3.3: must choose a Bodyguard if able. challenge-rules only counts exerted Bodyguards as candidates.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/rules/challenge-rules.ts:598-606` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m9.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Namaari cannot challenge an exerted non-Bodyguard while a ready Bodyguard is legal
- **Passes when:** a normal attacker is unaffected
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-bodyguard-ready-vs-can-challenge-ready` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m9 KNOWN-FAIL BUG-54 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: ready Bodyguards skipped; 25 can-challenge-ready cards share the path (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-bodyguard-ready-vs-can-challenge-ready`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-bodyguard-ready-vs-can-challenge-ready ffe329bd6: Namaari 7 pass; 107 Bodyguard/ready-challenge card files 553 pass; engine 167 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the 6-line diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 1e28ef642 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: getBodyguardCandidatesForOwner dropped ready Bodyguards, so an attacker with a "can challenge ready characters" grant was not forced onto one (CR 8.3.3). Fix: a ready Bodyguard counts when canChallengeReadyCharacters(attacker, candidate) holds. Behaviour change listed: the 25 cards with a ready-challenge grant (Namaari, Cinderella - Stouthearted, Piglet, Arthur, Gizmoduck, Li Shang, Mulan x2, One Last Hope, Lilo, Darkwing Duck, Maximus, Shere Khan, Pick a Fight, Attack of the Vine and prints) now respect ready Bodyguards. Open: the planner pre-filter still treats only exerted Bodyguards as required (the engine check rejects the extra candidate; diagnostics only); the Bodyguard candidate check calls cantBeChallenged without the attacker.
