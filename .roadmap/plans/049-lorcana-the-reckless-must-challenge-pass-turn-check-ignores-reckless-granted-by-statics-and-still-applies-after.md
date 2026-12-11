---
id: 49
title: Lorcana: the Reckless "must challenge" pass-turn check ignores Reckless granted by statics and still applies after Reckless was lost
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 49: Lorcana: the Reckless "must challenge" pass-turn check ignores Reckless granted by statics and still applies after Reckless was lost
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
- **Core objective:** CR 8.7.3. pass-turn checks printed and temporary Reckless only; quest.ts already handles static grants and lost keywords. Captain Hook - Ruthless Pirate and Tropical Rainforest - Jaguar Lair grants are missed; Maui - Soaring Demigod after HeiHei quests still blocks the pass.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/turn/pass-turn.ts:767-792` vs `runtime-moves/moves/core/quest.ts:133-149` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m3.test.ts (a, b, c)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** statically granted Reckless blocks pass-turn when the character can challenge
- **Passes when:** Reckless lost this turn does not block pass-turn
- **Passes when:** test-engine hasKeyword reflects a lost keyword (noted stale in the repro)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-reckless-pass-turn-check` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-reckless-pass-turn-check`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
