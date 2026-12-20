---
id: 152
title: Coconut: record the rulings for questions no official source answers
type: chore
version: 0.6.0
status: planned
created: 2026-12-19
---

# Plan 152: Coconut: record the rulings for questions no official source answers
> Type: chore · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Record one ruling per open question in .roadmap/notes/coconut-2026-12-19/coconut-research-official.md section 5 that is not already settled, so the Coconut items have a fixed spec. Already settled: ties (CR 1.8.4, active player first), duplicates allowed (owner), once-per-game as CR 6.1.13.2 over the whole game (owner), Nick Wilde (CR 6.1.5.1), Sisu "opposing" from the owner (CR 1.3.5.2). Owner delegated the rest ("whatever you think"); defaults proposed: Coconut is outside the game, not a card, not in play, untargetable, removed when its player leaves; concession removes like 9.2.3; Donald Duck - Flustered Sorcerer stays 25 (absolute); Robin's Bow is outside the 60 and fires at the start of that player's first turn; "once during your turn" without a printed activation is usable whenever an activated ability could be (like Boost, CR 8.4.1); all sets legal, only Bend to My Will banned (staff); dual-ink Coconuts count both inks toward the 3-ink cap (community).
- **Out of scope:** engine code.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** rulings on the Coconut items.
- **Schema/interface changes:** none
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** every section-5 question has a ruling or an official citation, labelled official, staff (Discord) or owner-delegated
- **Fails if:** a community-only answer is labelled official.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Write the rulings -> target: roadmap rulings
- [ ] Step 2: Re-check sources for changes (Discord, LorcanaJSON changelog) right before v0.6.0 builds -> target: notes

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-19, owner):** 2026-12-20, owner: duplicate Coconuts in one pod are allowed ("this is fine"); once-per-game is tracked however the rules track it (CR 6.1.13.2 over the whole game); the rest of the no-source questions are delegated to the engine coder ("whatever you think"). Lore ties: settled by CR 1.8.4 (active player first), not a ruling.
