---
id: 79
title: Lorcana: a delayed "at the start of your next turn" effect created on the opponent's turn fires a full round late
type: bug
version: 0.1.1
status: planned
created: 2026-12-10
---

# 🐛 Plan 79: Lorcana: a delayed "at the start of your next turn" effect created on the opponent's turn fires a full round late
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:**
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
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
- [ ] Step 1: Re-run the repro on the current stack and confirm the cause -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census affected cards -> target: ruling
- [ ] Step 3: Fix on `fix/lorcana-delayed-next-turn-trigger-timing`; move the repro into the engine's tests -> target: engine files
- [ ] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
