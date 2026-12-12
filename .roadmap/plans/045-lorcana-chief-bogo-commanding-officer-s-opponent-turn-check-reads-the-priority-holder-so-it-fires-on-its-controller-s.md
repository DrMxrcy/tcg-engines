---
id: 45
title: Lorcana: Chief Bogo - Commanding Officer's opponent-turn check reads the priority holder, so it fires on its controller's own turn
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 45: Lorcana: Chief Bogo - Commanding Officer's opponent-turn check reads the priority holder, so it fires on its controller's own turn
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Chief Bogo - Commanding Officer's "during an opponent's turn" trigger fires on its controller's own turn while the opponent holds priority.
- **Expected:** "During an opponent's turn" means the turn owner is an opponent, whoever holds priority.
- **Repro steps:** Audit `repro/triggers/t6b.test.ts`; `018-chief-bogo-commanding-officer.test.ts`, `195-lilo-bundled-up.test.ts`, `delayed-triggers.test.ts`.

## 🩺 Root Cause
- **Culprit:** `triggered-abilities/index.ts` during-turn condition (opponent branch), `replacement-effects.ts:587`, `getDelayedDuePlayerId` (~209).
- **Why:** They read the priority holder (`priority.holder` / `framework.state.currentPlayer`) as "whose turn".

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-45 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-45: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (7c8bea1dd)
- **Fails if:** Bogo stops triggering on the opponent's turn, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new tests on 6de59de1: Bogo Expected 0 Received 1; Lilo Expected discard Received play; delayed duePlayerId player_two not player_one (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-opponent-turn-gate-uses-turn-owner a8980e280: Bogo/Lilo/17 restriction cards 84 pass; engine triggered/replacement/delayed 31 pass 0 fail; tsc 0/0; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1372 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** triggered-abilities `whose: "opponent"` uses priority.holder ?? currentPlayer; when the opponent holds priority during your turn (resolving a trigger) the gate passes on your own turn.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `triggered-abilities/index.ts:1453-1461`; card 008/018 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t6b.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Bogo does not trigger on its controller's turn when the opponent holds priority
- **Passes when:** control: Bogo triggers on the opponent's turn
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-opponent-turn-gate-uses-turn-owner` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: t6b KNOWN-FAIL BUG-45 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: three priority-holder-as-turn reads (Bogo condition, Lilo replacement, end-of-turn delayed due player); trigger restrictions and static conditions already use the turn owner (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-opponent-turn-gate-uses-turn-owner`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-opponent-turn-gate-uses-turn-owner a8980e280: Bogo/Lilo/17 restriction cards 84 pass; engine triggered/replacement/delayed 31 pass 0 fail; tsc 0/0; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1372 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 7c8bea1dd (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: three places read the priority holder as "whose turn": the during-turn opponent condition (Chief Bogo - Commanding Officer), the during:"opponents-turn" replacement (Lilo - Bundled Up), and the end-of-turn delayed trigger due player. All now read the turn owner. Behaviour changes listed: Bogo and Lilo on their controller's own turn while the opponent holds priority; an end-of-turn delayed trigger created off-priority (no printed card today; Candy Drift is created on its own turn, unchanged). Not changed: getDelayedDueCompletedTurns start-of-next-turn (BUG-79), stale comment pass-turn.ts:697.
