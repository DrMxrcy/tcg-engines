---
id: 59
title: Lorcana: wrong activated-ability costs on Maui - Whale, Obscurosphere, Cobra Bubbles - Former CIA and Elsa - Fierce Protector
type: bug
version: 0.1.2
status: planned
created: 2026-12-09
---

# 🐛 Plan 59: Lorcana: wrong activated-ability costs on Maui - Whale, Obscurosphere, Cobra Bubbles - Former CIA and Elsa - Fierce Protector
> Type: bug · Target: v0.1.2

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
- **Core objective:** Printed costs: Maui 2 {I} (model 1), Obscurosphere 2 {I} + banish (model 1), Cobra Bubbles 2 {I} (model exert), Elsa 1 {I} + discard (model also exerts). Looks like a cost-extraction bug where the digit glued to the ability name was lost; sweep for other cards with the same pattern. Maui's own test asserts the wrong cost.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 003/114 + 009/106 Maui, 005/099 Obscurosphere, 006/188 Cobra Bubbles, 008/060 Elsa (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k2k4.test.ts (K4)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each ability pays exactly the printed cost, by test; not activatable with one ink short
- **Passes when:** sweep of all activated costs vs printed text recorded; other mismatches filed
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-activated-ability-ink-costs` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-activated-ability-ink-costs`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
