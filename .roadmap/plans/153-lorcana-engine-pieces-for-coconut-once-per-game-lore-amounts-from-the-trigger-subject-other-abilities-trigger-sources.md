---
id: 153
title: Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources
type: feature
version: 0.6.0
status: done
created: 2026-12-19
---

# Plan 153: Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Once-per-game abilities check whether they already fully resolved this game (CR 6.1.13.2, copies independent); lore amounts can read the trigger subject (Ariel); triggers can filter on "other abilities" and never retrigger themselves (Tinker Bell).
- **Out of scope:** Coconut source and data.

## 🏗️ Architectural Blueprint
- **Files to create:** engine tests per piece
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src (trigger and duration handling), submodules/lorcana/packages/lorcana/lorcana-types (additive fields).
- **Schema/interface changes:** additive ability fields.
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** tests for each piece with a mock card
  > accepted: 2026-12-21 once-per-game.test.ts, trigger-subject-lore-amount.test.ts, other-abilities-source-filter.test.ts: before 3 pass / 7 fail, after 10/10 (lane 153); verifier (sonnet) PARTIAL: rule and code hold; divergence CR 6.1.13.2 (use counted at activation, later activation refused) recorded as ruling; typecheck unverified there, clean on the merge gate
- **Passes when:** existing once-per-turn tests unchanged; suites 0 new
  > accepted: 2026-12-21 once-per-turn path untouched (once-per-game.test.ts re-activates once-per-turn next turn); ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS
- **Fails if:** once-per-turn behaviour changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Once-per-game -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: ccbaac4a3 (ink/app e1c48edc6): once-per-game per player and ability copy, G.oncePerGameAbilityUses only after first use; tests 4/4 (2026-12-21)
- [x] Step 2: Trigger-subject amounts and other-ability source filter -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: af40fe517 (ink/app 967af0d95): resolve-variable-amount passes eventSnapshot so trigger refs resolve (Princess sings 3, quest 6); sourceFilter.otherAbilities; verifier (sonnet) PARTIAL: rule and code hold; divergence CR 6.1.13.2 (use counted at activation, later activation refused) recorded as ruling; typecheck unverified there, clean on the merge gate; ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Once-per-game (engine, CR 6.1.13.2 reading): the use is counted when the ability is activated, and a later activation is refused (ABILITY_USES_EXHAUSTED) instead of resolving with no effect; same as once-per-turn in this engine. Equivalent for every Coconut (no costs lost); declining "you may reveal" still uses Snow White. Only activated abilities are tracked.
- **Ruling (2026-12-21, engine):** otherAbilities source filter (engine): excludes any event whose source is the same card as the triggered ability, and challenge damage; exact for single-ability Coconuts (Tinker Bell).
