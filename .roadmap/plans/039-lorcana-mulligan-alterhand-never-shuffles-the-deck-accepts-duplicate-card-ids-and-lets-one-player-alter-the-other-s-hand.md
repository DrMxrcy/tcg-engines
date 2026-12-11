---
id: 39
title: Lorcana: mulligan (alterHand) never shuffles the deck, accepts duplicate card ids, and lets one player alter the other's hand
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 39: Lorcana: mulligan (alterHand) never shuffles the deck, accepts duplicate card ids, and lets one player alter the other's hand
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
- **Core objective:** CR 2.2.2.3: a player who altered their hand shuffles their deck; the engine leaves mulliganed cards at the bottom in a known order (every game with a mulligan). Duplicate ids in cardsToMulligan pass validation and draw an extra card (hand 8). args.playerId is not compared with the sender, so P1 can spend P2's mulligan. Three rules, one move: one fix branch per rule.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/setup/alter-hand.ts:36-100`, `flow/runtime-flow-config.ts:47-70`; check the app socket path `src/lib/socket/game/mulligan.ts` (read-only) for whether it already pins playerId (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t4.test.ts (a, b, c)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** after a mulligan of N≥1 cards the deck order is shuffled with the seeded RNG (replay stays deterministic)
- **Passes when:** cardsToMulligan with a repeated id is refused; hand is 7 after any legal mulligan
- **Passes when:** alterHand with args.playerId ≠ sender is refused
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-mulligan-shuffle-and-input-checks` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-mulligan-shuffle-and-input-checks`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
