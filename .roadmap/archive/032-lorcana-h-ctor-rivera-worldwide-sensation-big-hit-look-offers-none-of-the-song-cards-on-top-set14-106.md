---
id: 32
title: Lorcana: Héctor Rivera - Worldwide Sensation BIG HIT look offers none of the song cards on top (set14-106)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 32: Lorcana: Héctor Rivera - Worldwide Sensation BIG HIT look offers none of the song cards on top (set14-106)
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
- **Core objective:** Héctor Rivera - Worldwide Sensation (set14-106) BIG HIT: "look at the top 3 cards of your deck. You may reveal a song card and put it into your hand. Put the rest into your discard." The audit put songs on top, quested and sang, and the look offered no card, only an empty answer. Prove and fix the song filter (a song is an action with the Song subtype).
- **Out of scope:** the "first time each turn" sing trigger timing unless the repro shows it is the cause.

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014/characters/106-hector-rivera-worldwide-sensation.ts` and its test; the look/scry filter (`scry-effect.ts`, `automation/planner.ts`, both high-risk), how other "reveal a song card" cards filter.
- **Files to modify:** the card file if its filter is wrong (per-card fix); the shared filter only if every song filter is affected (then list the cards).
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** with a song among the top 3, both on quest and on first sing, the look offers that song; choosing it puts it in hand and the other two go to the discard
- **Passes when:** with no song among the top 3, all three go to the discard and nothing is offered
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-hector-rivera-song-look` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Reproduce: engine test with a known song on top, quest, assert the song is offered; same for the first sing. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: `106-hector-rivera-worldwide-sensation.test.ts`
- [ ] Step 2: Root cause; grep every card that filters for songs and record whether each shares it -> target: ruling on this item
- [ ] Step 3: Fix and make the step-1 tests pass -> target: card file or filter
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-hector-rivera-song-look`
- [ ] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09 repro (notes/audit-2026-12-09/repro/bot/b32.test.ts): engine resolves Héctor Rivera correctly; failure was the app ability-audit harness. Close as not-a-bug.
