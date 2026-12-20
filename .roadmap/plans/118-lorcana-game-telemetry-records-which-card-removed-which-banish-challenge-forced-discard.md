---
id: 118
title: Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)
type: feature
version: 0.4.0
status: done
created: 2026-12-19
---

# Plan 118: Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)
> Type: feature · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** App ask 2: per game, a list of removal records `{ kind: "banish" | "challenge" | "discard", actorDefinitionId, actorOwner, targetDefinitionId, targetOwner, turn }`, so the app can say "their X removed your Y in N% of games" (#1430). Domain events already carry sources in places (`types/domain-events.ts:113` `sourceId`, `:150`, `:317` `sourceCardId`); first map which banish, challenge and discard paths publish a source and which do not (damage-from-effect banishes resolve at the game state check, so the source must be carried from the damage).
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts and its test; event publishing in submodules/lorcana/packages/lorcana/lorcana-engine/src only where a source is missing
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** seeded tests cover a challenge banish, an effect banish (direct and via damage at the game state check), and a forced discard, each with the right actor and target definitions and owners
  > accepted: 2026-12-19 fixture tests for challenge banish, banish effect, lethal deal-damage, state-check banish (modify-stat -2 W, reasonCardId) and random forced discard assert actor/target definitions and owners; pass on fivem
- **Passes when:** a removal with no card source (game rule, cost paid by the player) is recorded with a null actor, never a guessed one
  > accepted: 2026-12-19 test "records a banish paid as a cost with no actor": actorDefinitionId/actorOwner null; state-based sweep with source == target maps to null (code + ruling)
- **Passes when:** events consumed by the app keep their current shape (additive fields only)
  > accepted: 2026-12-19 only additive change: CardsDiscardedPayload.sourceId?: optional; no field removed or renamed; suites unchanged
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
  > accepted: 2026-12-19 fivem suites at ink/app 3aaba0853: engine 1657 pass / 1 fail (normal match admission, baseline), cards 11438 / 7 (generate-legacy-card-map x7, baseline): no new failure; pushed origin ink/app 3aaba0853
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Map which banish, challenge and discard paths publish a source card; write the gaps into this plan -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: rg over lorcana-engine/src for cardBanished/cardsDiscarded emitters (8 banish sites, 1 discard site) and sweepLethalDamageInPlay callers; gaps recorded as a ruling on plan 118 (2026-12-19)
- [x] Step 2: Tests for the removal records on seeded games -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.test.ts
  > evidence: game-telemetry.test.ts "removal records" (challenge, banish effect, lethal effect damage, game-state-check banish via -2 willpower, banish-self cost with null actor, random forced discard) + seeded zone-walk check (play->discard cards == banish records) on fivem: 26 pass 0 fail; self-review (no independent reviewer) (2026-12-19)
- [x] Step 3: Implement the records, adding a source to events only where missing -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/game-telemetry.ts
  > evidence: game-telemetry.ts removals collector; discard-effect.ts adds optional sourceId to cardsDiscarded (domain-events.ts); check-types clean; ink/app 3aaba0853 (2026-12-19)
- [x] Step 4: Suites against the baseline; hand the SHA to the app -> target: test box
  > evidence: fivem suites at ink/app 3aaba0853: engine 1657 pass / 1 fail (normal match admission, baseline), cards 11438 / 7 (generate-legacy-card-map x7, baseline): no new failure; pushed origin ink/app 3aaba0853 (2026-12-19)

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.

## ⚖️ Rulings

- **Ruling (2026-12-19, engine):** Source map (step 1): cardBanished carries sourceId on every banish path. Challenge (challenge.ts, reason "lethal damage from challenge") = the other combatant, null if it dealt 0. Banish effect, lethal deal-damage and move-damage = the effect source card. State-based sweep (lethal-damage-sweep.ts) = the reasonCardId its caller passes (effects, play-card, challenge cascades, so effect damage resolved at the game state check keeps its source), else the target itself (pass-turn, no cause): telemetry reads source == target there as no actor. Ability-cost banish (operations/banish.ts, reason "activated ability cost") = the paying card: telemetry records a null actor (cost paid by the player). Gap: cardsDiscarded (discard-effect.ts, the only emitter) has no source; add optional sourceId = the effect source card. Discards paid as costs (activate-ability.ts, play-card.ts) emit no cardsDiscarded and stay unrecorded (not forced removals).
