---
id: 158
title: Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned
type: feature
version: 0.6.0
status: done
created: 2026-12-19
---

# Plan 158: Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** A Coconut format in deck validation: at least 60 cards, up to 4 copies of the Coconut's linked card (e.g. Pawpsicle, Black Cauldron), every other card singleton, up to 3 inks counting the Coconut's, all sets legal, Bend to My Will banned.
- **Out of scope:** none

## 🏗️ Architectural Blueprint
- **Files to create:** tests
- **Files to modify:** submodules/lorcana/packages/lorcana/lorcana-types/src/decks/validate-deck.ts.
- **Schema/interface changes:** new format id (additive).
- **Downstream impact:** app deck builder can validate Coconut decks.

## ✅ Acceptance
- **Passes when:** valid and invalid deck tests per rule
  > accepted: 2026-12-21 validate-coconut-deck.test.ts 18 tests (size, linked/extra 4-copy names incl. Pawpsicle and Black Cauldron, singleton, 3 inks incl. dual-ink Coconut, Bend to My Will banned, Hiram legal): before export missing, after 65/65 in src/decks; self-review by parent (lane report and diff of validate-deck.ts); no independent verifier (types-only, no engine path)
- **Fails if:** other formats change.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-types/src/decks
  > evidence: validate-coconut-deck.test.ts written first: before SyntaxError COCONUT_FORMAT not found (47 pass / 1 fail) (2026-12-21)
- [x] Step 2: Format -> target: submodules/lorcana/packages/lorcana/lorcana-types/src/decks
  > evidence: be6f3f6a7 (ink/app dc798b547): COCONUT_FORMAT, CoconutDeckInput {inkTypes, fourCopyCardNames}, validateCoconutDeck; LORCANA_FORMATS unchanged (test); self-review by parent (lane report and diff of validate-deck.ts); no independent verifier (types-only, no engine path); ink/app 2808ffe24 (batch c11, pushed), fivem: engine 1834 pass / 1 fail (baseline admission test), cards 11820 pass / 7 fail (all generate-legacy-card-map), check-types 0/0/0; 2-player fuzz seeds 2000-2199 0/200 differ from 33a7de8c3; 4-seat pod 200/200 winners and 3-seat 300/300 winners, GATE: PASS (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Coconut deck copies (engine reading, no official ruling): a card's own copy text overrides the singleton default (Microbots any number, Dalmatian Puppy up to 99); The Glass Slipper is capped at 1 unless the Coconut names it. The Coconut and Robin Hood's Bow are not in the deck list. Coconut is its own format id (validateCoconutDeck), not in LORCANA_FORMATS.
- **Ruling (2026-12-25, agent):** Confirmed by a moderator, 2026-08-22: up to 99 Dalmatian Puppies in a Coconut deck.
