---
id: 71
title: Lorcana: the opponent's projected board carries the names, costs and ids of cards a player is privately looking at (scry and deck search)
type: bug
version: 0.1.3
status: planned
created: 2026-12-09
---

# 🐛 Plan 71: Lorcana: the opponent's projected board carries the names, costs and ids of cards a player is privately looking at (scry and deck search)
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
- **Core objective:** selection-context builds revealedCards with labels; project-board spreads pending effects and bag payloads into every viewer's board. The app already strips non-chooser payloads (board-masks.ts:346), so this is defense in depth and an upstream-worthy fix.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/resolution/action-effects/selection-context.ts:716-744`, `runtime-game/project-board.ts` (pendingEffects/bagEffects), search-deck candidate ids (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r7-scry-leak.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** the non-chooser's projection has no labels, costs or card ids of privately looked-at cards
- **Passes when:** the chooser's projection is unchanged (app decision UI still works)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-projection-hides-private-selection` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-projection-hides-private-selection`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
