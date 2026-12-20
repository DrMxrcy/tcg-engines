---
id: 160
title: Triage app handoff 3: 11 suspected card-rules bugs from another client's community reports, plus a Support-then-removal bot idea
type: chore
version: 0.4.0
status: planned
created: 2026-12-19
---

# Plan 160: Triage app handoff 3: 11 suspected card-rules bugs from another client's community reports, plus a Support-then-removal bot idea
> Type: chore · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** For each item in .roadmap/notes/app-handoff-3/engine-handoff-3.md (from the app, 2026-12-19, pin 0036b8df8; suspicions from reading code, no tests), write the card test first on the current ink/app tip. Report one verdict per item: confirmed (bug filed), no bug (test kept as regression), or inconclusive. Rules from CR 2.3.0 and official sources only (CR 1.2.3 "do as much as you can" for items 1-2; CR 6.1.5 sequential effects).
- **Out of scope:** fixing confirmed bugs here (each gets its own bug item); the bot idea (item 12) goes to FEAT-128 or the incubator.

## 🏗️ Architectural Blueprint
- **Files to create:** regression tests for no-bug items; verdict note .roadmap/notes/app-handoff-3/verdicts.md.
- **Files to modify:** none in engine code.
- **Schema/interface changes:** none
- **Downstream impact:** the app records each verdict in its coverage manifest.

## ✅ Acceptance
- **Passes when:** each of items 1-11 has a verdict with a test path (passing regression test, or failing test saved with a filed bug) and a CR/official citation.
- **Passes when:** passing regression tests land on a test branch with 0 new suite failures.
- **Fails if:** a verdict rests on engine behaviour alone, or a fix is made inside this item.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Rules and card-text research for items 1-11 (official sources) -> target: .roadmap/notes/app-handoff-3
- [ ] Step 2: Probe tests on the test box for items 1-11 -> target: lorcana-cards tests
- [ ] Step 3: File bugs for confirmed items, land regression tests, write verdicts for the app -> target: roadmap, notes
