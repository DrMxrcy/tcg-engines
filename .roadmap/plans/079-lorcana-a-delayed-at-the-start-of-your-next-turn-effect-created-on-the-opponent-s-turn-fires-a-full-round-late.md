---
id: 79
title: Lorcana: a delayed "at the start of your next turn" effect created on the opponent's turn fires a full round late
type: bug
version: 0.1.1
status: active
created: 2026-12-10
---

# 🐛 Plan 79: Lorcana: a delayed "at the start of your next turn" effect created on the opponent's turn fires a full round late
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** A delayed "at the start of your next turn" (or "at the end of your next turn") trigger created on the opponent's turn fires a full round late.
- **Expected:** CR 6.2.7.2 and 3.2.1.3/3.2.1.4: "your next turn" is the controller's very next turn.
- **Repro steps:** Audit `repro/extra/x6-delayed-next-turn.test.ts`; `runtime-moves/effects/delayed-triggers.test.ts`.

## 🩺 Root Cause
- **Culprit:** `triggered-abilities/index.ts` getDelayedDueCompletedTurns (~216).
- **Why:** It always added 1 to the controller's completed turns, even when created during the opponent's turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a delayed trigger created on the controller's own turn fires early, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: delayed-triggers on 6de59de1: 5 pass 1 fail (Expected 1 Received 0) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-delayed-next-turn-trigger-timing f751098db: delayed-triggers 6 pass; engine triggered/continuous 185 pass; Candy Drift 2 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1372 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 6.2.7.2. getDelayedDueCompletedTurns uses the controller's completed turns + 1, which is right on the controller's own turn and one turn late on the opponent's turn. Same family as the "until the start of your next turn" window bug.
- **Out of scope:** the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-10 follow-up audit, evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `triggered-abilities/index.ts` getDelayedDueCompletedTurns (under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/extra/x6-delayed-next-turn.test.ts`
- **Downstream impact:** the app's games on the next pin.

## ✅ Acceptance
- **Passes when:** created on the opponent's turn, it fires at the start of the controller's next turn
- **Passes when:** created on the controller's own turn, it still fires at the start of their next turn
- **Passes when:** the repro fails before the fix and passes after, on `fix/lorcana-delayed-next-turn-trigger-timing` cut from upstream main
- **Passes when:** full card and engine suites and check-types on hp show no new failure against the stack baseline
- **Fails if:** any other card changes behaviour without being listed in a ruling

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm the cause -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: x6 KNOWN-FAIL BUG-79 (2026-12-11)
- [x] Step 2: Find the root cause and census affected cards -> target: ruling
  > evidence: ruling 2026-12-11: next-turn due count ignored the turn owner; no printed card creates a next-turn delayed trigger (Candy Drift is end-of-turn, unchanged) (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-delayed-next-turn-trigger-timing`; move the repro into the engine's tests -> target: engine files
  > evidence: fix/lorcana-delayed-next-turn-trigger-timing f751098db: delayed-triggers 6 pass; engine triggered/continuous 185 pass; Candy Drift 2 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the diff (2026-12-11)
- [x] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1372 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: getDelayedDueCompletedTurns returned completed+1 for "next turn" timings regardless of whose turn it was. Fix: +1 only when the turn owner (resolveTurnOwnerId) is the controller. Covers both "start of your next turn" and "end of your next turn" delayed triggers (same rule). No printed card creates a next-turn delayed trigger today; Candy Drift (end-of-turn) unchanged.
