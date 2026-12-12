---
id: 58
title: Lorcana: Honey Lemon - Chemical Genius makes the opponent discard without paying the printed 2 ink (006-074, P2-011)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 58: Lorcana: Honey Lemon - Chemical Genius makes the opponent discard without paying the printed 2 ink (006-074, P2-011)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Honey Lemon - Chemical Genius's HERE'S THE BEST PART makes the opponent discard without paying the printed 2 ink (006-074 and P2-011).
- **Expected:** Printed: "you may pay 2 {I} to have each opponent choose and discard a card." CR 6.1.5.1: the ink is paid as the effect resolves; if it cannot be paid the effect stops.
- **Repro steps:** Audit `repro/cards/k1k3.test.ts` (K3), `k2k4.test.ts` (K3b); `074-honey-lemon-chemical-genius.test.ts` and new `p2-011-...test.ts` (3 tests each).

## 🩺 Root Cause
- **Culprit:** Card data `006/characters/074-honey-lemon-chemical-genius.ts` and `p2-011-honey-lemon-chemical-genius-challenge.ts`.
- **Why:** The optional discard had no pay-cost wrapper.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-58 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-58: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (c1f69f515)
- **Fails if:** the discard happens without 2 ink being paid, or the option is offered when it cannot be paid

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Honey Lemon tests on 6de59de1: 2 pass 4 fail (ink Expected 0 Received 2; discard happens with < 2 ink) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-honey-lemon-pay-2-ink a77e0627e: Honey Lemon x2 + Basil + Merryweather 11 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the data diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10546 / 37 vs upstream 1371/2, 10537/36: the 1 extra failure was an untracked audit repro (zz-audit/extra/x2-bug36.test.ts, Hunny Sage) left on the box by the BUG-36 run, not in this branch; removed; 0 new failures from this fix (2026-12-11)
- **Core objective:** Printed "you may pay 2 {I} to have each opponent choose and discard a card"; model has no pay-cost. Use the pay-cost wrapper (as Merryweather 005/076).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 006/074, p2-011 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k1k3.test.ts (K3), k2k4.test.ts (K3b)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** accepting spends 2 ink; with less than 2 ink the option is not payable
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-honey-lemon-pay-2-ink` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro K3/K3b on 78dab91a0 and 7c66366eb: KNOWN-FAIL BUG-58 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: card data only (both printings); pay-cost wrapper as Merryweather 005/076 and Basil 006/091; census of "you may pay N {I} to" without pay-cost found no other triggered case (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-honey-lemon-pay-2-ink`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-honey-lemon-pay-2-ink a77e0627e: Honey Lemon x2 + Basil + Merryweather 11 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the data diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10546 / 37 vs upstream 1371/2, 10537/36: the 1 extra failure was an untracked audit repro (zz-audit/extra/x2-bug36.test.ts, Hunny Sage) left on the box by the BUG-36 run, not in this branch; removed; 0 new failures from this fix (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as c1f69f515 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Printed 006-074 / P2-011: "When you play this character, you may pay 2 {I} to have each opponent choose and discard a card." CR 6.1.5.1 and 6.1.4. Fix (data): discard wrapped in pay-cost {ink: 2} inside the existing optional, as Merryweather 005/076 and Basil 006/091; the engine skips the optional when the cost cannot be paid. Census: other "you may pay N {I} to" matches are activated costs or Boost reminder text, not this bug.
