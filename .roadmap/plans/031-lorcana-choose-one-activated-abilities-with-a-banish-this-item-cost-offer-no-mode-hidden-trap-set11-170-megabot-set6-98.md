---
id: 31
title: Lorcana: "Choose one" activated abilities with a banish-this-item cost offer no mode (Hidden Trap set11-170, MegaBot set6-98)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 31: Lorcana: "Choose one" activated abilities with a banish-this-item cost offer no mode (Hidden Trap set11-170, MegaBot set6-98)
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
- **Core objective:** Hidden Trap (set11-170) SNAP! and MegaBot (set6-98) DESTROY! are "⟳, Banish this item — Choose one: …". The app's audit activates them and then the engine offers no mode (`CHOOSE mode 0: no option the engine offered`). Prove whether a modal effect whose source paid a banish-self cost loses its modes (source gone from play when the choice is built), and fix it so both modes are offered and resolve.
- **Out of scope:** other modal cards unless the same root cause covers them (list them in a ruling; fix them only if the same code path, same test style); the app's audit.

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/011/items/170-hidden-trap.ts` and `.test.ts`; `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/006/items/098-megabot.ts` and `.test.ts`; `submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/abilities/activate-ability.ts`; the modal ("choose one") resolution in the effect resolver.
- **Files to modify:** most likely the resolver's mode-offer path (high-risk area: shared resolver; owner decides the approach).
- **Downstream impact:** every "⟳, banish this item — choose one" card; the app's pick/mode decision family.
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** activating SNAP! with a legal item and a legal opposing character in play offers both modes; each mode resolves (item banished / -2 ¤ this turn) and Hidden Trap is in the discard
- **Passes when:** the same holds for MegaBot (banish chosen item / banish chosen damaged character)
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-modal-after-self-banish` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Reproduce: engine test activating SNAP! and DESTROY! through the real move, asserting both modes are offered. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: `170-hidden-trap.test.ts`, `098-megabot.test.ts`
- [ ] Step 2: Find the root cause and list every card file with the same cost + modal shape -> target: ruling on this item
- [ ] Step 3: Fix and make the step-1 tests pass -> target: resolver / activate-ability
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-modal-after-self-banish`
- [ ] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09: MegaBot refuted; Hidden Trap confirmed (repro/bot/b2final.test.ts: planner.ts:1062 treats a chosen-target banish as illegal, forcing mode 1 for player and bot). Narrow this item to Hidden Trap.
