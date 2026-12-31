---
id: 384
title: Lorcana: random games with real cards check every step for stuck moves and hidden cards
type: chore
version: 0.8.10
status: done
created: 2026-12-25
bugsFound: 407
---

# Plan 384: Lorcana: random games with real cards check every step for stuck moves and hidden cards
> Type: chore · Target: v0.8.10

## 🎯 Target Scope & Boundaries
- **Core objective:** Find stuck prompts, refused offers, crashes and shown hidden cards while an item is built, not in the release review.
- **Out of scope:** Whether a card does what its text says.

## 🏗️ Architectural Blueprint
- **Files to create:** lorcana-cards/src/cards/real-card-games.test.ts
- **Files to modify:** CLAUDE.md on ink/roadmap (rule 5: run it for every item)
- **Schema/interface changes:** none
- **Downstream impact:** none; test only

## ✅ Acceptance
- **Passes when:** more than 400 random games of 2, 3 and 4 players end without a report
  > accepted: 2026-12-25 463 random games of 2 to 4 players (from seed 5000) at c64680299: 0 reports
- **Passes when:** the short default run is green in the card suite
  > accepted: 2026-12-25 default run of 3 games: pass, 17 s, inside the card suite 12370/0
- **Fails if:** the default run makes the card suite clearly slower, or a report is hidden instead of fixed

## 🚶 Step-by-Step Checklist
- [x] Step 1: Write the games and their checks -> target: real-card-games.test.ts
  > evidence: 463 random games of 2 to 4 players (from seed 5000) at c64680299: 0 reports; found the stuck Alma Madrigal and the refused Bounce before the release review; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299 (2026-12-25)
- [x] Step 2: Run them for every item, and make that a rule -> target: CLAUDE.md
  > evidence: 463 random games of 2 to 4 players (from seed 5000) at c64680299: 0 reports; found the stuck Alma Madrigal and the refused Bounce before the release review; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299 (2026-12-25)
