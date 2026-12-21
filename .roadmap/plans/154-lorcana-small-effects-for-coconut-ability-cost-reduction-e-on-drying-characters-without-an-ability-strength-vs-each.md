---
id: 154
title: Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text
type: feature
version: 0.6.0
status: planned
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
- **Fails if:** existing card behaviour changes.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Effects with tests -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
- [ ] Step 2: Suites -> target: test box

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-21, engine):** Sisu (engine reading of card text + Q6): a character is never compared with itself; with no opposing character the condition is true; opposing is measured from the Coconut owner.
- **Ruling (2026-12-21, engine):** Winnie "without an ability" (engine reading): no printed ability or keyword and none gained from another card's static at play time. Dumbo: only the character's own {E} abilities while drying; "exert one of your characters" costs still need a dry character. Donald: two statics, Boost ability cost -1 and -1 to play cards with Boost.
