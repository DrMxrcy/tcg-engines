---
id: 48
title: Lorcana: move-to-location cost reductions take the largest instead of adding up, and Raksha - Fearless Mother's once-per-turn discount applies to every move
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 48: Lorcana: move-to-location cost reductions take the largest instead of adding up, and Raksha - Fearless Mother's once-per-turn discount applies to every move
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
- **Core objective:** CR 1.5.4 payment modifiers stack. move-character-to-location uses Math.max; Raksha has no usage counter. (The fuzz location loops turned out to be legal free moves, tracked in the bot loop item, not this bug.)
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/core/move-character-to-location.ts:203-206`; cards 003/201 Map of Treasure Planet, 003/136 RLS Legacy, 010/107 Raksha (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m5.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Map (-1) + RLS Legacy (-2) on a cost-3 move costs 0
- **Passes when:** Raksha: second move in the same turn pays full cost
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-move-cost-reductions-stack` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-move-cost-reductions-stack`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
