---
id: 157
title: Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist
type: feature
version: 0.6.0
status: planned
created: 2026-12-19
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
- **Passes when:** checklist note exists
- **Fails if:** a text not checked against an official image.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Data and versions -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut
- [ ] Step 2: Tests -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut
- [ ] Step 3: Checklist note -> target: .roadmap/notes

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.
