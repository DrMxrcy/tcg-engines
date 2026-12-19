---
id: 97
title: Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried
type: bug
version: 0.2.0
status: done
created: 2026-12-18
foundIn: 77
bugsFound: 105, 107
---

# 🐛 Plan 97: Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R4): planner.ts ~1493-1517 pushPermutation keeps the first combination's permutations up to the cap; if all fail validation the bot has no answer again (BUG-77 fallback only drops base targets). Overflow diagnostics also report a fabricated actual: cap + 1 (~1457-1462, ~1730, ~2570).
- **Expected:** when an ordered ("in any order") choice has more orderings than the planner cap, the bot still tries every target combination and finds a legal one; an optional ("you may") ordered effect keeps both decline and accept; overflow diagnostics report the real count or say it is a lower bound.
- **Repro steps:** put-on-bottom "in any order" of 3 chosen from 5 (10 combinations × 6 orderings, cap 16) where only the last combination validates: the bot got 0 candidates and the diagnostic said actual 17 (`automation/automated-actions.test.ts`, "ordered target permutations past the search cap").

## 🩺 Root Cause
- **Culprit:** `expandOrderedTargetVariants` / `pushPermutation` in `automation/planner.ts` (added by BUG-77 `1579aa12a`) filled the cap depth-first from the first combination; the resolution cap ignored the optional branch; seven diagnostics wrote `cap + 1` as the actual.
- **Why:** permutations were generated combination by combination, so the cap ran out before later combinations; fix: count first, round-robin one ordering per combination past the cap, include `optionalValues.length` in the resolution cap, report real or lower-bound counts.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 bot finds the only valid late combination past the cap (pinned: 16 candidates, round-robin); optional ordered effect keeps candidates incl. accept; diagnostics report actual 60
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 with planner.ts from d93c83fbe / 63d02d0b9 the may-effect test fails; with 1579aa12a the 2 ordering tests fail (actual 17 vs 60); all pass with the fix
- **Fails if:** under-cap planner output changes, the planner becomes nondeterministic or slower, or the engine/card suites or fuzz regress against the stack baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 failing tests before the fix: 0 candidates; diagnostic actual 17 instead of 60 (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: d93c83fbe: count-first + round-robin past the cap, honest diagnostics at 7 sites; automation 245/0 on stack (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: fix/lorcana-planner-permutation-cap c640b2dac (3 commits on BUG-77 1579aa12a): engine 2 fail = upstream, cards = upstream, 0 new; tsc clean; fmt clean. Stack ink/app d70be4dab: planner commit 6cbb99db3 gated engine 1559/1, cards 11023/7, 0 new vs df5c656fb; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners; test-only d70be4dab engine 1559/1. Fuzz 60 wall 54s -> 49s. Verifier (sonnet) round 1 CONFIRMED, round 2 PARTIAL (optional test passed on old planner) -> fixed in c640b2dac, fail/pass shown verbatim. (2026-12-19)
- [x] Step 4: Fix: Lorcana: an optional ordered-target effect ("you may … in any order") still leaves the bot with no candidates when the ordered variants fill the cap, because the optional × ordered product overflows -> target: TBD
  > evidence: ca665b952 + c640b2dac: resolution cap includes optionalValues.length, decline and accept both kept; failing-first test shown fail on old planner / pass on fix (stack 93/0 in file) (2026-12-19)

## 🐞 Found during build

- Step 4: Lorcana: an optional ordered-target effect ("you may … in any order") still leaves the bot with no candidates when the ordered variants fill the cap, because the optional × ordered product overflows (2026-12-19) — observed: Verifier on BUG-97: planner.ts ~1738-1748 — when ordered variants reach the cap and optionalValues is [false, true], cartesianProduct exceeds cap×choice×named and returns values: [], so the bot has no answer again. Pre-existing; same 'bot always has an answer' intent.
