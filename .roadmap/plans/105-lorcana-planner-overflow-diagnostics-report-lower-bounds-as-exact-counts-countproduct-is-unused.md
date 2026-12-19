---
id: 105
title: Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 97
---

# 🐛 Plan 105: Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.2.0 review: planner.ts:1526 omits the lower-bound note when targetVariants was sliced to 16; countBoundedCombinations can drop below COUNT_SATURATED after saturating; ink/app Math.max undercounts damage-move reverse pairs; countProduct never called.
- **Expected:** Planner overflow diagnostics mark every count that is a lower bound (sliced target variants, saturated counts, damage-move reverse pairs on ink/app) and the unused countProduct helper is removed. Dead overflow branches at the two MAX_SAFE_INTEGER call sites are removed or made reachable.
- **Repro steps:** Unit test: pool of 8 choose 3 any order (56 combinations x 6 orderings) gives a diagnostic flagged as a lower bound; countBoundedCombinations stays saturated once it saturates.

## 🩺 Root Cause
- **Culprit:** `automation/planner.ts` (BUG-97 branch c640b2dac): ordered-overflow message :1526, countBoundedCombinations :908, countProduct :919, overflow branches :1287/:1389; ink/app d70be4dab Math.max undercount :1799.
- **Why:** BUG-97 added honest counts for the common case only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 8-of-3 ordered pool diagnostic flagged lower bound; saturation sticky; verifier x2 candidate output unchanged (POSITIVE_INFINITY only in compare/slice)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 3 new tests fail on old planner, pass on fix (89 pass 0 fail); fd8bff845 test 1 fail reverted / 2 pass
- **Fails if:** planner candidate output, ordering or determinism changes (diagnostics text only), or planner tests change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: old planner: 3 new tests fail (Received "...keeping the first permutations..."; C(56,28) Expected 7648690600760440 Received 321685687669321; saturation Expected 9007199254740991 Received 225179981368524); stack test for fd8bff845 with it reverted: 1 pass 1 fail (Expected to contain "(count is a lower bound)") (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix b6beea99c (stack 992fac072 + fd8bff845 + test feb9e0ae2): lower-bound flags, exact gcd countBoundedCombinations (verifier BigInt oracle 0 mismatches over 47,905 cases), countProduct and dead overflow branches removed; automated-actions 98 pass, src/automation 251 pass; feb9e0ae2 test-only, self-reviewed by parent (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 683335320: check-types 3 pkgs exit 0; engine 1571 pass/1 fail, cards 11027 pass/7 fail, 0 new vs baseline; fuzz 60/60 winner GATE PASS; two independent Sonnet verifier passes; feb9e0ae2 test-only: src/automation 251 pass 0 fail, engine check-types 0 (2026-12-19)
