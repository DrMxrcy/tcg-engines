---
id: 75
title: Test the engine paths the app depends on that no suite runs (save/restore 2%, replay 5%, view filter 0%) and the 678 card files without active tests
type: chore
version: 0.3.0
status: done
created: 2026-12-09
---

# Plan 75: Test the engine paths the app depends on that no suite runs (save/restore 2%, replay 5%, view filter 0%) and the 678 card files without active tests
> Type: chore · Target: v0.2.0

## 🎯 Target Scope & Boundaries
- **Core objective:** From the 2026-12-09 coverage run (77% engine lines): persistence.ts, replay.ts, view-filter.ts, security.ts and network-state.ts are near 0%; the app restores games from snapshots. 145 card test files have no active tests (legacy, commented out) and 533 card files have none.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `.roadmap/notes/audit-2026-12-09/README.md` coverage section (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** a snapshot saved and loaded mid-game equals the live state including `G.staticEffectsVersion` (fuzz: 14 of 1,200 games, seeds 160, 215, 305, 370, 555, 615, 700, 775, 785, 865, 950, 1080, 1125, 1165, showed the loaded game one version ahead or behind after the next move; no gameplay difference seen, but the bot's state fingerprint hashes it)
  > accepted: 2026-12-19 loaded snapshot equals live incl staticEffectsVersion: clearMeta fix 09e65abda; dedicated test fails 10 vs 9 before; snapshot fuzz 0 divergences (was 22 in 19 of 240 games)
- **Passes when:** snapshot save/load round-trip tests for every pending-decision type
  > accepted: 2026-12-19 snapshot-round-trip.test.ts covers choose-first, mulligan, bag target, choose-one (bag + pending), optional, discard own/opponent, player target, scry, name-card, bag ordering, reveal window, trigger in challenge
- **Passes when:** card files with no active test reduced to a stated number, highest-risk (non-keyword abilities) first
  > accepted: 2026-12-19 card files without an active test 597 -> 504: 93 of the 97 highest-risk (non-keyword abilities, no tested printing) now have behavioural tests (batch A 49, batch B 44; 15 + 12 legacy commented-out files replaced); the other 4 fail correctly and are BUG-138
- **Fails if:** anything in the app repo or its worktrees is edited

## 🚶 Step-by-Step Checklist
- [x] Step 1: List the 145 + 533 files ranked by ability complexity -> target: see scope
  > evidence: note .roadmap/notes/2026-12-19-chore-75-untested-cards.md on 773a9fbf8: 70 test files without an active test (62 commented-out legacy, 8 empty stubs) + 527 card files with no test = 597 (was 145 + 533 = 678); 433 with non-keyword abilities, 369 reprints tested in another printing; 97 with non-keyword abilities and no tested printing = step 3 batch; ranked top 150 + per-set summary; counting method stated (2026-12-19)
- [x] Step 2: Write the snapshot round-trip tests -> target: see scope
  > evidence: test/lorcana-snapshot-roundtrip (on FEAT-90 tip 0036b8df8): 20db3b878 round-trip tests for 14 pending-decision states + pregame/bag/reveal/challenge (full state, staticEffectsVersion, bot fingerprint, next moves); 09e65abda clearMeta ignores undefined static fields (version test 10 vs 9 before, 29/29 after); snapshot fuzz 240 games: 22 snapshot-divergence issues before, 0 after, 0 gameplay differences; stack 5bbecb879 engine 1630/1 cards 11038/7 0 new, check-types 0, fuzz 60/60; Sonnet verifier CONFIRMED (no skipped needed bump; patch-id equal) (2026-12-19)
- [x] Step 3: Generate card tests in batches with the lorcana-test-generation skill -> target: see scope
  > evidence: test/lorcana-untested-cards-a (11 commits) + -b (9 commits) on ea0f368fc, tightened by 655d331b8 after Sonnet review (PARTIAL: Raya once-reading, 5 negatives ignoring results, vacuous Yzma, lenient bag guards -> fixed; gaps added); ink/app 655d331b8: check-types 3 pkgs 0; engine 1645 pass 1 fail, cards 11409 pass 7 fail, 0 new; repro 0 regression; fuzz 1200/1200 winners. Bugs filed: BUG-138 (4 cards), BUG-139 (Bogo DEPUTIZE static classification), BUG-140 (Hana's Inkcaster up to 2), BUG-141 (Vine Pod lenient choice) (2026-12-19)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Fuzz on stack a95906d9b (2026-12-11): 19 of 240 snapshot-checked games diverge after save/load, every one only in G.staticEffectsVersion (off by 1-2): seeds 2125 2250 2265 2280 2300 2395 2410 2510 2515 2745 2755 2770 2800 2805 2900 2915 2930 3000 3050. Same rate as 78dab91a0. The audit-suite report now counts these as snapshot-version-only (c9fbd2368); fixing the counter is this item.
