---
id: 78
title: Lorcana: a character whose willpower is reduced to 0 or below is not banished (no game state check on willpower changes)
type: bug
version: 0.1.1
status: planned
created: 2026-12-10
---

# 🐛 Plan 78: Lorcana: a character whose willpower is reduced to 0 or below is not banished (no game state check on willpower changes)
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
- **Core objective:** CR 1.8.1.4: a character with damage equal to or greater than its willpower is banished at the game state check; 0 damage >= 0 willpower banishes. The only damage-vs-willpower banish check is in deal-damage-effect.ts:199-200, guarded by willpower > 0, so a willpower reduction never banishes. Add the check to the shared game state check.
- **Out of scope:** the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-10 follow-up audit, evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/resolution/action-effects/deal-damage-effect.ts:199-200`, `runtime-moves/state/game-state-check.ts` (high-risk: runs after every action) (under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/extra/x4-zero-willpower.test.ts`
- **Downstream impact:** the app's games on the next pin.

## ✅ Acceptance
- **Passes when:** an undamaged willpower-3 character given -3 willpower is banished at the next state check
- **Passes when:** negative willpower also banishes
- **Passes when:** the fuzz invariant lethal-not-banished stays at 0
- **Passes when:** the repro fails before the fix and passes after, on `fix/lorcana-zero-willpower-banish` cut from upstream main
- **Passes when:** full card and engine suites and check-types on hp show no new failure against the stack baseline
- **Fails if:** any other card changes behaviour without being listed in a ruling

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm the cause -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census affected cards -> target: ruling
- [ ] Step 3: Fix on `fix/lorcana-zero-willpower-banish`; move the repro into the engine's tests -> target: engine files
- [ ] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
