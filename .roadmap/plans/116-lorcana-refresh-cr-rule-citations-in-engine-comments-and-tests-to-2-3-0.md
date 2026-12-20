---
id: 116
title: Lorcana: refresh CR rule citations in engine comments and tests to 2.3.0
type: chore
version: 0.3.0
status: done
created: 2026-12-19
---

# Plan 116: Lorcana: refresh CR rule citations in engine comments and tests to 2.3.0
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** comments and test names cite the rule numbers of CR 2.3.0. Known stale citations on `ink/app` at 5b8b5bed3:
  - "CR 6.7.5" for active-player-first ordering (now 6.7.6; 6.7.5 is the game state check): `lorcana-engine/src/targeting/runtime/target-resolver.ts:1469-1507`, `draw-effect.ts`, `mill-effect.ts`, `gain-lore-effect.ts`, `lose-lore-effect.ts`, `gain-ink-drop-effect.ts`, `lorcana-engine/src/testing/each-player-active-first.test.ts:2,81`.
  - "Rule 6.7.7" in `lorcana-engine/src/runtime-moves/resolution/resolve-bag.ts:1508` (now 6.7.8 / 6.7.8.1; 6.7.7 is last-known information).
  - Anything citing 7.1.6.1, removed in 2.3.0 (its content moved to 6.7.8.1).
- **Out of scope:** behavior changes; citations in upstream files the fork has not touched, unless they are wrong for 2.3.0 and the line is already in a fork diff.

## 🏗️ Architectural Blueprint
- **Files to create:** none.
- **Files to modify:** the files above, plus any found by `rg -n "CR [0-9]|Rule [0-9]" lorcana-engine/src`, checked against the 2.3.0 text.
- **Schema/interface changes:** none.
- **Downstream impact:** none (comments and test names only).

## ✅ Acceptance
- **Passes when:** every citation touched names the 2.3.0 rule whose text matches the code it describes, checked against comprehensive-rules-2.3.0.txt.
  > accepted: 2026-12-19 15 citations changed, each checked against comprehensive-rules-2.3.0.txt (6.7.6 active player first; 6.7.8.1 action played during resolution); table .roadmap/notes/chore-116/citations.md; parent self-review of the diff vs CR text
- **Passes when:** `check-types` is clean and the engine suite is unchanged against the baseline.
  > accepted: 2026-12-19 check-types 3 pkgs 0; engine 1616/1 before and after on 327f52626; in ink/app 8d4f1903e: check-types 3 pkgs 0; engine 1645 pass 1 fail, cards 11402 pass 7 fail, 0 new vs baseline; repro 0 regression, 0 issues; fuzz 1200/1200 winners
- **Fails if:** any non-comment code changes.

## 🚶 Step-by-Step Checklist
- [x] Step 1: List every CR citation in lorcana-engine/src and lorcana-cards tests touched by the fork, with its 2.3.0 rule -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: table .roadmap/notes/chore-116/citations.md: 282 citation rows in fork-diff lines of lorcana-engine/src + lorcana-cards tests (+ resolve-bag line named by the plan), each against comprehensive-rules-2.3.0.txt; 15 stale (14x CR 6.7.5 for active-player-first, now 6.7.6; Rule 6.7.7 in resolve-bag.ts, now 6.7.8.1); 7.1.6.1 cited nowhere (2026-12-19)
- [x] Step 2: Update the stale ones and run check-types and the engine suite -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src
  > evidence: chore/lorcana-cr230-citations 29da59475 (stack-only): 13 files 15+/15-, non-comment filter empty (12 comments, 2 describe titles); stack da3a59a07 in ink/app 8d4f1903e: check-types 3 pkgs 0; engine 1645 pass 1 fail, cards 11402 pass 7 fail, 0 new vs baseline; repro 0 regression, 0 issues; fuzz 1200/1200 winners; review: parent self-review (no independent reviewer; comments only) (2026-12-19)

## 📚 Sources
- Sources: CR 2.3.0, effective 2026-10-16 (https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf, text in .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt); Hyperia City Set Release Notes, 2026-10-19 (https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/). Research of 2026-12-19 read ink/app at 5b8b5bed3 (read-only scouts, no suites run).
