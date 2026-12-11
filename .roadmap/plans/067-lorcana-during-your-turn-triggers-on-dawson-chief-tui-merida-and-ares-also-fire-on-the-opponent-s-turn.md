---
id: 67
title: Lorcana: "During your turn" triggers on Dawson, Chief Tui, Merida and Ares also fire on the opponent's turn
type: bug
version: 0.1.2
status: planned
created: 2026-12-09
---

# 🐛 Plan 67: Lorcana: "During your turn" triggers on Dawson, Chief Tui, Merida and Ares also fire on the opponent's turn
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
- **Core objective:** CR 6.1.13.1/6.1.13.6. The models carry once-per-turn but no during-turn restriction: Dawson - Puzzling Sleuth 007-161, Chief Tui - Weaving a Tale 011-161, Merida - Wisp Conjurer 013-050/231, Ares - God of War 010-104; check Alma 008-034, Antonio 008-005, Powerline 009-110/233.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card files above (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t3.test.ts, t3b.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each trigger does not enter the bag on the opponent's turn and still does on yours
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-during-your-turn-trigger-gates` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-during-your-turn-trigger-gates`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
