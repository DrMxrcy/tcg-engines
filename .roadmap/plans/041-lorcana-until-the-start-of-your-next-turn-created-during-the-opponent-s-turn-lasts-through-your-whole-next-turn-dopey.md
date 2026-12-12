---
id: 41
title: Lorcana: "until the start of your next turn" created during the opponent's turn lasts through your whole next turn (Dopey - Always Playful)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 41: Lorcana: "until the start of your next turn" created during the opponent's turn lasts through your whole next turn (Dopey - Always Playful)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** "Until the start of your next turn" effects created on the opponent's turn (Dopey - Always Playful ODD ONE OUT) last through the controller's whole next turn.
- **Expected:** CR 3.2.1.3: such effects end in the Ready step of the controller's next turn.
- **Repro steps:** Audit `repro/extra` Dopey case; `006-dopey-always-playful.test.ts`, `rules/effect-registry.test.ts`, `continuous-effects.test.ts`, five `action-effects/__tests__` resolver tests.

## 🩺 Root Cause
- **Culprit:** `rules/effect-registry.ts` resolveEffectWindow (~71) always gave the full-round window [T, T+N-1].
- **Why:** Neither the controller nor the turn owner was passed, so an off-turn effect counted a full round from the opponent's turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-41 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-41: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (c8de54146)
- **Fails if:** an own-turn effect in 2 players stops lasting through the opponent's turn, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new tests on 6de59de1: Dopey Expected 2 Received 4; registry/continuous 7 pass 3 fail; five resolvers 11 pass 5 fail (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-until-start-of-next-turn-window 0a7894602: 161 card files 530 pass 0 fail; engine effects/registry/scoped 100 pass 0 fail; Eeyore 47 pass; tsc 0/0; verifier CONFIRMED (sonnet), its 3p for-each-opponent gap fixed with a fallback + test (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1383 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 6.1.13.3: the effect ends at the start of the controller's next turn. effect-registry always uses [T, T+1] and expires on `expiresAtTurn < current`, so an effect created on the opponent's turn T survives the controller's turn T+1. Same file: their-next-turn reads the priority holder.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `rules/effect-registry.ts:60-76`, `runtime-moves/effects/continuous-effects.ts:321` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t2.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Dopey banished on the opponent's turn: the +2 {S} is gone once the controller's next turn begins
- **Passes when:** an effect created on your own turn still lasts through the opponent's turn
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-until-start-of-next-turn-window` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: Dopey off-turn case KNOWN-FAIL BUG-41 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: effect-registry window ignores controller/turn owner; six resolvers fixed; census 176 cards, only Dopey resolves off-turn in 2p (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-until-start-of-next-turn-window`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-until-start-of-next-turn-window 0a7894602: 161 card files 530 pass 0 fail; engine effects/registry/scoped 100 pass 0 fail; Eeyore 47 pass; tsc 0/0; verifier CONFIRMED (sonnet), its 3p for-each-opponent gap fixed with a fallback + test (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1383 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as c8de54146 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: effect-registry.ts resolveEffectWindow gave "until the start of your next turn" a full round without knowing controller or turn owner (CR 3.2.1.3). Fix widened to all six resolvers sharing it (modify-stat, gain/lose-keyword, restriction, grant-ability, property-modification); unknown turn order falls back to the old window. scoped-challenge-restriction test setup now resolves each source on its controller's turn (assertions kept). Not changed: create-triggered-ability, replacement, cost-reduction, play-from effects (no card uses them with this duration off-turn). 3+ player own-turn effects now last a full round.
