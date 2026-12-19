---
id: 107
title: Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 97
---

# 🐛 Plan 107: Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: buildTargetVariants slices at planner.ts:1320-1323 and :1421-1424 (ink/app :1270,:1371) before expandOrderedTargetVariants. 6 targets choose 3 = 20 combinations; a validator accepting only one of the last 4 gives 0 candidates, the BUG-97 symptom. Also: overflow diagnostic branches at :1287 and :1389 are dead (enumerate called with MAX_SAFE_INTEGER); resolution cap x optionalValues applies to all four families, not only ordered effects.
- **Expected:** When a choose-N effect has more than 16 target combinations, the planner still reaches every combination within its search budget (round-robin across combinations before ordering), so a validator that accepts only a late combination still yields a candidate.
- **Repro steps:** Planner test: 6 targets choose 3 (20 combinations), validator accepts one of the last 4 only; today 0 candidates.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts buildTargetVariants slices combinations to targetCombinationsPerFamily (16) before expandOrderedTargetVariants (c640b2dac :1320-1323, :1421-1424; ink/app :1270, :1371).
- **Why:** BUG-97 fixed ordering past the cap but kept the combination slice ahead of it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 6 targets choose 3: 20 validations, accepted combination at index >=16 found; verifier CONFIRMED (bound stated planner.ts:1778-1782, holds for all 4 callers)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old planner + new tests: 3 fail; fix 91 pass
- **Fails if:** under-cap planner output or ordering changes, nondeterminism, or validateCandidate calls grow without a bound (state the bound).

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: automated-actions.test.ts "reaches a combination past the cap" on old planner: 0 candidates (Received 0) ordered + unordered; verifier: old planner 88 pass 3 fail (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix 3d8042fd6 (stack d881fc55d): combination budget max(16, min(C(pool,floor(pool/2)), 16*pool)) = 70 default; every combination of a fixed size from the capped pool reached; lower-bound flag only when combinations cut; src/automation 181 pass (clean) / 251 (stack) (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack d881fc55d: check-types 3 pkgs 0; engine 1573 pass 1 fail, cards 11027 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED (accepted trade-off: up to 70 validations vs 16 for >16-combination choices) (2026-12-19)
