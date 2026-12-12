---
id: 84
title: Lorcana: Focused Search lets any character card be revealed, not only one named Kevin (scry name filter ignored)
type: bug
version: 0.1.2
status: done
created: 2026-12-11
---

# 🐛 Plan 84: Lorcana: Focused Search lets any character card be revealed, not only one named Kevin (scry name filter ignored)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Card filter {type:"name",equals:"Kevin"}; scry-effect.ts evaluateSingleFilter handles only has-name and its default returns true. Printed: "You may reveal a character card named Kevin or an item card and put it into your hand." Probe: chore-37-probes/slice-4/p1.test.ts (FOCUSEDSEARCH|action#1: a character NOT named Kevin must be refused): received success, card in hand. Census other cards whose scry/search filter uses type "name".
- **Expected:** Printed: "reveal a character card named Kevin or an item card"; a non-Kevin character is refused (CR 5.2.6).
- **Repro steps:** CHORE-37 probe FOCUSEDSEARCH action#1; 013/actions/167-focused-search.test.ts; engine testing/named-scry-reveal.test.ts.

## 🩺 Root Cause
- **Culprit:** lorcana-engine scry-effect.ts evaluateSingleFilter and automation/planner.ts matchesScryFilter.
- **Why:** Neither had a case for the "name" filter type, so their default branch returned true and any card passed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-84 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-84: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (c322a4881)
- **Fails if:** Kevin or an item is refused, or a scry filter other than name/has-name changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: probe "a character NOT named Kevin must be refused" Expected false Received true on 6de59de1; card + engine tests fail before (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-focused-search-name-filter 19e989884: cards 82 pass / 0 fail; engine test 10/0; tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL: fix correct, residual planner gap filed BUG-91; suites hp review3 6de59de1+19e989884: engine 1373/2, cards 10541/36 vs 1371/2, 10537/36: 0 new failures (2026-12-12)
- [x] Step 3: Verify suite is green
  > evidence: cherry-picked as c322a4881; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 013-167 Focused Search: "reveal a character card named Kevin or an item card". CR 5.2.6/5.2.6.1: a name check reads the whole name line (not the version), either half of an ampersand name counts. Cause: scry-effect.ts evaluateSingleFilter and planner.ts matchesScryFilter had no "name" case; the default returned true. Fix (engine, narrow): new internal helper cardMatchesNameFilter (card-utils.ts, not exported from the package index) over the existing cardHasName; both paths handle "name"; the planner also gains "has-name" so it agrees with the validator. Census of name filters on scry/look: Focused Search, The Queen - Crown of the Council (non-Queen characters now refused, as printed), John Smith's Compass (a character costing more than 3 that is not Pocahontas now refused, as printed); has-name planner change affects only the automated choice of Woody - Leader of the Toys and Belle - Reflective Writer. Verifier (sonnet) PARTIAL: fix correct; the planner still accepts any card for has-classification, has-keyword and is-song (filed as BUG-91 in v0.1.3); search-deck-effect.ts name matching stays case-sensitive (pre-existing).
