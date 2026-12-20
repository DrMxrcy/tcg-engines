---
id: 145
title: Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent
type: feature
version: 0.5.0
status: done
created: 2026-12-19
---

# Plan 145: Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** About 28 cards whose "each opponent" effects today hit only the first other seat use the existing each-opponent selector, and 14 "chosen by an opponent" prompts are asked of each opponent in turn order (CR 1.3.5.2, 6.7.6). Covers BUG-131 (3-player each-opponent discard).
- **Out of scope:** "chosen opponent" (separate item); 2-player behaviour.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** card files in group G2 of .roadmap/notes/coconut-2026-12-19/coconut-card-audit.md; submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting/runtime/target-resolver.ts if the selector needs per-opponent prompts.
- **Schema/interface changes:** none expected
- **Downstream impact:** app sees one prompt per opponent.

## ✅ Acceptance
- **Passes when:** every card in the audit's each-opponent group affects all opponents in a 3-player test
  > accepted: 2026-12-20 76/76 3-player tests: both opponents affected, controller untouched
- **Passes when:** "chosen by an opponent" prompts go to each opponent, active-player-first order
  > accepted: 2026-12-20 prompts P2 then P3, each chooser offered only their own cards; 4-player leaver skipped
- **Passes when:** BUG-131 repro passes; suites 0 new; 2-player fuzz identical
  > accepted: 2026-12-20 BUG-131/162 tests pass without the workarounds; 2-player fuzz 24 seeds identical (f81acf3a5a1419ba); fivem at ink/app 99588c7ab (batch: 194,195,145,147 part 1): engine 1734 pass / 1 fail (baseline); cards 11743 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors
- **Fails if:** 2-player results change; a card outside the list changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: List the cards (from the audit) and write 3-player tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: each-opponent-three-player.test.ts (76 tests, 53-row audit group) before: 35 pass 41 fail; ink/app d8d2be712 (2026-12-20)
- [x] Step 2: Remap selectors and prompts -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: EACH_OPPONENT/OPPONENTS mapped to each-opponent (types + guards); BUG-131/162 workarounds removed; 37 card files wrapped in for-each-opponent active player first; restriction windows use real seats; removed queued opponents skipped; lane executor; verifier (sonnet) CONFIRMED with 145+147 combined (Chernabog windows 2/3/4 correct, no double count) (2026-12-20)
- [x] Step 3: Suites and 2-player fuzz diff -> target: test box
  > evidence: 2-player fuzz identical (24 seeds, cmp FUZZ-IDENTICAL); fivem at ink/app 99588c7ab (batch: 194,195,145,147 part 1): engine 1734 pass / 1 fail (baseline); cards 11743 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
