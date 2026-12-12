---
id: 78
title: Lorcana: a character whose willpower is reduced to 0 or below is not banished (no game state check on willpower changes)
type: bug
version: 0.1.1
status: done
created: 2026-12-10
---

# 🐛 Plan 78: Lorcana: a character whose willpower is reduced to 0 or below is not banished (no game state check on willpower changes)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** A character whose willpower is reduced to 0 or below is not banished: the game state check skips undamaged cards and no check runs after a willpower reduction.
- **Expected:** CR 1.8.1.4 (damage >= willpower banishes) checked after any effect resolves (CR 1.8.1); 0 damage >= 0 willpower.
- **Repro steps:** Audit `repro/extra/x4-zero-willpower.test.ts`; `runtime-moves/state/game-state-check.test.ts` (5 new tests).

## 🩺 Root Cause
- **Culprit:** `runtime-moves/state/lethal-damage-sweep.ts` (~52) skipped damage <= 0; `modify-stat-effect.ts` never ran the sweep.
- **Why:** The sweep only looked at damaged cards and willpower reductions did not trigger it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-78 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-78: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (44677291f)
- **Fails if:** a character with willpower above its damage is banished, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: game-state-check on 6de59de1: 19 pass 4 fail (Expected discard Received play) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-zero-willpower-banish 41f6d934c: game-state-check 23 pass; engine state/action-effects 294 pass; +W cards 21 pass; tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; card failure set identical to base) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1376 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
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
- [x] Step 1: Re-run the repro on the current stack and confirm the cause -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: x4 KNOWN-FAIL BUG-78 (2026-12-11)
- [x] Step 2: Find the root cause and census affected cards -> target: ruling
  > evidence: ruling 2026-12-11: sweep skipped undamaged cards; no printed card applies -{W}, so only a +{W} source leaving play reaches it with real cards (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-zero-willpower-banish`; move the repro into the engine's tests -> target: engine files
  > evidence: fix/lorcana-zero-willpower-banish 41f6d934c: game-state-check 23 pass; engine state/action-effects 294 pass; +W cards 21 pass; tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; card failure set identical to base) (2026-12-11)
- [x] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1376 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 44677291f (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: lethal-damage-sweep skipped cards with 0 damage and modify-stat never ran a game state check, so willpower at or below 0 never banished (CR 1.8.1.4). Fix: the sweep checks undamaged cards that have a numeric willpower; modify-stat runs the sweep after any negative willpower modifier. No printed card applies -{W} (census), so real-card change is limited to an undamaged character dropping to 0 when a +{W} source leaves. Fuzz invariant check moves to the stack audit gate.
