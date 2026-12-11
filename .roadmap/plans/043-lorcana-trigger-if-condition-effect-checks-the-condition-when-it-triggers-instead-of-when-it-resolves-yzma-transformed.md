---
id: 43
title: Lorcana: "[trigger], if [condition], [effect]" checks the condition when it triggers instead of when it resolves (Yzma - Transformed Kitten and ~120 abilities)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 43: Lorcana: "[trigger], if [condition], [effect]" checks the condition when it triggers instead of when it resolves (Yzma - Transformed Kitten and ~120 abilities)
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
- **Core objective:** CR 6.2.4: a secondary condition is checked only on resolution. triggerMatchesEvent evaluates ability.condition at trigger time, so a condition false then and true at resolution never enqueues. The data mixes trigger-defining filters (must stay at trigger time, e.g. Elsa - Ice Surfer "named Anna") with true "if" clauses: needs a census and a model split.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `triggered-abilities/index.ts:1559-1581, 1730-1747`, `runtime-moves/resolution/resolve-bag.ts:1281-1310` (high-risk: every triggered ability) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t5.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** census of the ~120 abilities tagged trigger-filter vs secondary-if from printed text, recorded as a ruling
- **Passes when:** Yzma's ability enqueues and resolves when the hand comparison becomes true before it resolves
- **Passes when:** trigger-defining filters keep their current behavior (existing tests green)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-secondary-if-condition-at-resolution` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-secondary-if-condition-at-resolution`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
