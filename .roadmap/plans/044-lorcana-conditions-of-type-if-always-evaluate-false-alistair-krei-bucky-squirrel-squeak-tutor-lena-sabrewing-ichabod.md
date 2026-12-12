---
id: 44
title: Lorcana: conditions of type "if" always evaluate false (Alistair Krei, Bucky - Squirrel Squeak Tutor, Lena Sabrewing, Ichabod Crane)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 44: Lorcana: conditions of type "if" always evaluate false (Alistair Krei, Bucky - Squirrel Squeak Tutor, Lena Sabrewing, Ichabod Crane)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Conditions of type "if" (free-text placeholders) always evaluate false, so Alistair Krei, Bucky - Squirrel Squeak Tutor (+promo), Lena Sabrewing and Ichabod Crane never give their effect.
- **Expected:** Each card gives its effect when its printed condition holds and not otherwise.
- **Repro steps:** Audit `repro/cards/k7k8.test.ts` (K7); the four card test files and `catalog-condition-types.test.ts`.

## 🩺 Root Cause
- **Culprit:** `rules/condition-evaluator.ts:1774` `case "if": return false`; five card files carried `{type:"if", expression}`.
- **Why:** Placeholder conditions were never translated into evaluable condition types.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-44 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-44: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (bd701e95c)
- **Fails if:** a card condition that evaluated before stops evaluating, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: card tests on 6de59de1: 7 pass 5 fail (Alistair/Bucky/Bucky promo/Lena Expected 1 Received 0; Ichabod Expected 6 Received 5); catalog test lists exactly the 5 cards (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-if-condition-type-unsupported 49fc22761: cards 44 pass 0 fail; engine conditions 148 pass 0 fail; types/engine/cards tsc 0; verifier PARTIAL (no defect; Ichabod shifted-onto edge noted) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1374 pass / 2 fail, cards 10550 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** condition-evaluator returns false for `{type:"if", expression}` ("Unsupported"); the four cards' conditional effects never run. Fix the card data to supported condition types (per-card files) rather than parsing free text.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `rules/condition-evaluator.ts:1774`; cards 006/087 Alistair Krei, 002/073 + p1-015 Bucky, 010/042 Lena Sabrewing, 010/148 Ichabod Crane (their test files have 0 active tests) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k7k8.test.ts (K7)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each of the four cards gives its effect when its printed condition holds and not otherwise, by test
- **Passes when:** no card file uses `type: "if"` afterwards (grep)
- **Passes when:** in development builds an unknown condition type throws instead of returning false
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-if-condition-type-unsupported` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: k7k8 K7 KNOWN-FAIL BUG-44 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: census of 64 condition types reachable from card data; only the 5 "if" placeholders were unhandled (selfReplacement types handled elsewhere) (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-if-condition-type-unsupported`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-if-condition-type-unsupported 49fc22761: cards 44 pass 0 fail; engine conditions 148 pass 0 fail; types/engine/cards tsc 0; verifier PARTIAL (no defect; Ichabod shifted-onto edge noted) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1374 pass / 2 fail, cards 10550 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as bd701e95c (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: five card files used {type:"if", expression} placeholders that condition-evaluator returns false for. Fix: real conditions per card (target-query, used-shift, cards-under, played-this-turn + cost-comparison); additive lorcana-types CardFilter member "played-this-turn"; unknown condition types throw only when NODE_ENV === "development" (app dev server runs development: catalog test guarantees no card reaches it; no engine code builds always/strength/willpower/lore conditions); EVALUATED_CONDITION_TYPES exported from @tcg/lorcana-engine/testing. Known limitation: Ichabod Crane does not count a cost-5 character played this turn that was then shifted onto (old behaviour never counted anything).
