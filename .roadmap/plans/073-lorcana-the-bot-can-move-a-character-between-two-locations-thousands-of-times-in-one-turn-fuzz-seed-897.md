---
id: 73
title: Lorcana: the bot can move a character between two locations thousands of times in one turn (fuzz seed 897)
type: bug
version: 0.1.3
status: planned
created: 2026-12-09
---

# 🐛 Plan 73: Lorcana: the bot can move a character between two locations thousands of times in one turn (fuzz seed 897)
> Type: bug · Target: v0.1.3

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
- **Core objective:** Final fuzz: 5 of 1,200 games (seeds 379, 480, 541, 897, 1035) hit the 2,500-action limit because the bot moved one character back and forth between two copies of the same location. The moves are legal and free (Jolly Roger - Hook's Ship lets Pirates move free, Carl's House - Flying High has move cost 0, Ring of Stones - Place of Legends twice with Ursula - Deal Maker and Boun - Precocious Entrepreneur), with 0 ink left. Not the Raksha discount bug. The planner has no no-progress guard: it keeps choosing a move that changes nothing useful. Decide whether the fix belongs in the planner (skip a move back to a location the character just left this turn) or the deadlock detector.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `automation/planner.ts`, `automation/deadlock.ts`, move-to-location (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/harness/zz-audit-diag.test.ts (FUZZ_SEEDS=897)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** seeds 379, 480, 541, 897 and 1035 finish without the action limit
- **Passes when:** a repeated-move guard (if needed) does not stop legal different moves
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-bot-free-move-loop` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-bot-free-move-loop`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
