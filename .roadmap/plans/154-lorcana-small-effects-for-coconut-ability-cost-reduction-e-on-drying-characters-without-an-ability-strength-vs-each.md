---
id: 154
title: Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text
type: feature
version: 0.6.0
status: done
created: 2026-12-19
---

# Plan 154: Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Engine support for the small effects the 31 Coconuts need: Donald Boost cost reduction, Dumbo letting drying characters use {E}, Winnie's "without an ability" filter, Sisu's strength compared with each opposing character, and John Silver's quest-at-location discard-and-draw (text of 2026-11-26).
- **Out of scope:** Coconut source.

## 🏗️ Architectural Blueprint
- **Files to create:** tests per effect
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-engine/src, submodules/lorcana/packages/lorcana/lorcana-types.
- **Schema/interface changes:** additive.
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** one test per effect against its printed text
  > accepted: 2026-12-21 coconut-small-effects.test.ts 19 tests (Donald, Dumbo, Winnie, Sisu, John Silver incl. draw = {L}) green on ink/app 2808ffe24; before: INSUFFICIENT_INK, CARD_DRYING, RESOLVE_PENDING_EFFECT_UNAVAILABLE, CARD_DRYING, draw 0; verifier (sonnet) PARTIAL: Donald/Dumbo/Winnie/Sisu MET and inert for non-opt-in cards; John Silver draw delivered after merge with 153 (test un-skipped, ink/app 2808ffe24); planner test, polarity entry and location case added (5aa90ac0a)
- **Fails if:** existing card behaviour changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Effects with tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: 140b3b23e + 5aa90ac0a + un-skip 2808ffe24 (ink/app 9c4ed5b2d, 158d34d72, 2808ffe24): ability-cost-reduction (Boost), cost-reduction keyword, can-use-exert-abilities-turn-played, without-ability and strength-vs-each-opposing filters, John Silver path; verifier (sonnet) PARTIAL: Donald/Dumbo/Winnie/Sisu MET and inert for non-opt-in cards; John Silver draw delivered after merge with 153 (test un-skipped, ink/app 2808ffe24); planner test, polarity entry and location case added (5aa90ac0a) (2026-12-21)
- [x] Step 2: Suites -> target: test box
  > evidence: ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Sisu (engine reading of card text + Q6): a character is never compared with itself; with no opposing character the condition is true; opposing is measured from the Coconut owner.
- **Ruling (2026-12-21, engine):** Winnie "without an ability" (engine reading): no printed ability or keyword and none gained from another card's static at play time. Dumbo: only the character's own {E} abilities while drying; "exert one of your characters" costs still need a dry character. Donald: two statics, Boost ability cost -1 and -1 to play cards with Boost.
