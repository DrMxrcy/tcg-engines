---
id: 146
title: Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)
type: feature
version: 0.5.0
status: done
created: 2026-12-19
---

# Plan 146: Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)
> Type: feature · Target: v0.5.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A "chosen opponent" effect asks its controller to choose among the remaining opponents when it resolves (CR 6.1.3, 1.3.5.2) instead of taking the first other seat. New selector plus conversion of the 34 cards in group G1 of the Coconut card audit.
- **Out of scope:** each-opponent effects; bot strategy beyond picking a legal opponent.

## 🏗️ Architectural Blueprint
- **Files to create:** chosen-opponent selector and tests
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting, submodules/lorcana/packages/lorcana/lorcana-types (target type), the G1 card files.
- **Schema/interface changes:** new target type in lorcana-types (additive).
- **Downstream impact:** app gets a player-choice prompt in 3+ player games; 2-player auto-picks the only opponent as today.

## ✅ Acceptance
- **Passes when:** each G1 card offers every remaining opponent in a 3-player test and applies the effect to the chosen one
  > accepted: 2026-12-20 47/47 3-player tests; 4-player leaver excluded
- **Passes when:** the bot picks a legal opponent without stalling
  > accepted: 2026-12-20 bot answers with a remaining opponent; nothing left pending; resolveOpponentId skips removed players
- **Passes when:** 2-player: no new prompt, identical fuzz; suites 0 new
  > accepted: 2026-12-20 2-player no-prompt test; 2-player fuzz 200 seeds identical (verifier: C vs A 0 divergences); fivem at ink/app 1c1e805df (batch: 146,147 part 2,196): engine 1736 pass / 1 fail (baseline); cards 11799 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors
- **Fails if:** 2-player gains a prompt; check-types breaks for the app's imports.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Selector and type, with engine tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/targeting
  > evidence: ForEachOpponentEffect chosen?: boolean (additive; no new target enum, since one choice spans steps), chosen-opponent.ts helpers, player prompt among remaining opponents; chosen-opponent-three-player.test.ts before 1 pass 46 fail; ink/app 76817e54c (2026-12-20)
- [x] Step 2: Convert the 34 cards with 3-player tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: 34 G1 cards (43 files) wrapped; 47 3-player tests pick seat 3 and check seat 2 untouched; 4-player removed seat never offered; lane executor; verifier (sonnet) REFUTED (2-player fuzz seed 2036) -> planner two-seat adapter 4521c8a29 + regression test fb6483f1f (fails without the fix) -> second verifier PARTIAL (test only, fixed) (2026-12-20)
- [x] Step 3: Bot choice, suites, fuzz -> target: test box
  > evidence: 2-player fuzz seeds 2000-2199 identical vs 99588c7ab; fivem at ink/app 1c1e805df (batch: 146,147 part 2,196): engine 1736 pass / 1 fail (baseline); cards 11799 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
