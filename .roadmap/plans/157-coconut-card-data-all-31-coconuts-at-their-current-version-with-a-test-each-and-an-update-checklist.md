---
id: 157
title: Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist
type: feature
version: 0.6.0
status: done
created: 2026-12-19
bugsFound: 206, 207, 209, 210
---

# Plan 157: Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist
> Type: feature · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Definitions for the 31 Coconuts at their current version (Beta 1.1 / 2 / 2.1 / 3), texts from LorcanaJSON formatCoconutCards.json (MIT, revision history) checked against the official images, version-tagged, one behavioural test each, plus a short checklist for when Ravensburger revises them.
- **Out of scope:** none

## 🏗️ Architectural Blueprint
- **Files to create:** submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut/ and tests; update checklist note.
- **Files to modify:** package exports (additive).
- **Schema/interface changes:** none
- **Downstream impact:** app can list Coconuts.

## ✅ Acceptance
- **Passes when:** 31 definitions with version tags; each test passes against printed text
  > accepted: 2026-12-21 31 definitions and 31 test files in lorcana-cards/src/cards/coconut, each with versionLabel (Beta 11, 1.1 5, 2 9, 2.1 5, 3 1). fivem, ink/app 28060f67d: card suite 11936 pass / 7 fail (all generate-legacy-card-map, baseline), engine suite 1859 pass / 1 fail (match admission, baseline), adapter 49/49, check-types clean for lorcana-types, lorcana-engine, lorcana-cards
- **Passes when:** checklist note exists
  > accepted: 2026-12-21 .roadmap/notes/2026-12-21-coconut-update-checklist.md; working copy in cards/coconut/README.md on ink/app
- **Fails if:** a text not checked against an official image.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Data and versions -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut
  > evidence: Robin Hood (014) and Scrooge McDuck (031) complete the 31; commits fad8b296f to 28060f67d. fivem, ink/app 28060f67d: card suite 11936 pass / 7 fail (all generate-legacy-card-map, baseline), engine suite 1859 pass / 1 fail (match admission, baseline), adapter 49/49, check-types clean for lorcana-types, lorcana-engine, lorcana-cards. 2-player fuzz against 2808ffe24, 200 seeds: identical play; 12 final states differ only by the new underFacedown card mark (2026-12-21)
- [x] Step 2: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut
  > evidence: One test file per Coconut, all green in the card suite. Self-review for spec and quality, plus one independent verifier (sonnet) on dd12f916d: no blockers; its finding that the Scrooge choice came after the turn or challenge had moved on is fixed with two tests in 28060f67d (2026-12-21)
- [x] Step 3: Checklist note -> target: .roadmap/notes
  > evidence: Note written: .roadmap/notes/2026-12-21-coconut-update-checklist.md (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-21, agent):** Engine reading, open to owner correction: Scrooge McDuck covers every player, cards already noted stay on offer if the Coconut's player then leaves, and cards moved under another card by Mickey Mouse - Bob Cratchit count as facedown even if they were faceup before.
- **Ruling (2026-12-21, agent):** App handover for ink/app 28060f67d: new public zone "collection" (classify it in hidden-info.ts and zone-classification.test.ts), withCoconuts returns matchRules.coconut.collectionCardIds, and rulesetHash changes with the zone table, so drain live games before the deploy.
- **Ruling (2026-12-22, agent):** Engine reading, open to owner correction: Woody & Buzz Lightyear draws the card when the Coconut is used, not when the cheaper Toy is played. Basis: CR 6.1.5.1, "[A]" of "[A]. If you do, [B]" is part of the resolving effect. The other reading is to draw only once the discount is used.
- **Ruling (2026-12-22, agent):** Engine reading, open to owner correction: John Silver with an empty hand may still "discard your hand" and draws cards equal to the character's {L}.
