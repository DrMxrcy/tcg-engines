---
id: 44
title: Lorcana: conditions of type "if" always evaluate false (Alistair Krei, Bucky - Squirrel Squeak Tutor, Lena Sabrewing, Ichabod Crane)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 44: Lorcana: conditions of type "if" always evaluate false (Alistair Krei, Bucky - Squirrel Squeak Tutor, Lena Sabrewing, Ichabod Crane)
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
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-if-condition-type-unsupported`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
