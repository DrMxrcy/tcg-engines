---
id: 60
title: Lorcana: Alma Madrigal - Family Matriarch, Calhoun - Courageous Rescuer and Rolly - Chubby Puppy accept any card instead of the printed card type
type: bug
version: 0.1.2
status: planned
created: 2026-12-09
---

# 🐛 Plan 60: Lorcana: Alma Madrigal - Family Matriarch, Calhoun - Courageous Rescuer and Rolly - Chubby Puppy accept any card instead of the printed card type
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
- **Core objective:** Alma: search a Madrigal character, shuffle, put it on TOP (model: any card to hand). Calhoun: return a Racer character (no filter). Rolly: a character card into the inkwell (no cardType).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 004/002, 007/026, 008/026; engine filter readers `search-deck-effect.ts:67`, `return-from-discard-effect.ts:298`, `targeting/runtime/target-analysis.ts:962` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k5k10.test.ts (K5, K6, K10)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each card offers only matching cards; Alma's card ends on top of the deck after the shuffle
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-search-and-return-card-filters` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-search-and-return-card-filters`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CHORE-37 probe (2026-12-11, stack a95906d9b) confirms Alma Madrigal - Family Matriarch TO THE TABLE and adds a second defect: the card is search-deck {putInto:"hand", shuffle:true} with no filter, so a non-Madrigal card can be searched AND the found card goes to hand. Printed: "search your deck for a Madrigal character card and reveal that card to all players. Shuffle your deck and put that card on top of it." Fix both. Probe: chore-37-probes/slice-4/p5.test.ts (two tests).
