---
id: 13
title: Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase
type: chore
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 13: Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase
> Type: chore · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Before the fork is next rebased onto a newer upstream export, read the open upstream public syncs W42 (TheCardGoat/tcg-engines#233, head 792c387571903f58ead91280b2e5b2bb6dcce57f, 998 files +62851/-3068) and W43 (#234, head 98974cc17d4a6456b68f9179fe1122490195ce41, 1832 files +115944/-6892), both OPEN and unmerged on 2026-12-03, and say what they change for Lorcana. The app handoff claims "W42/W43 change no Lorcana rules"; this item checks that claim rather than trusting it.
- **Out of scope:** Merging either sync, rebasing the fork, or moving the app's pin. Other games (One Piece, Gundam, etc.) except to note shared engine changes. Posting anything upstream.

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/**` in both PR heads (clone read-only into a scratch directory; the GitHub PR diff API refuses over 300 files). Lorcana files touched, `composed-effect-resolver.ts`, `planner.ts`, `scry-effect.ts`, `play-card.ts`, card scripts of items 3-12.
- **Output:** a ruling on this item with the file list and a verdict per roadmap item (does it fix, touch or conflict).

## ✅ Acceptance
- **Passes when:** the list of Lorcana paths changed by W42 and W43 is recorded with counts
  > accepted: 2026-12-03 W42: 0 Lorcana paths; W43: 1 (submodules/lorcana/.github/workflows/ci.yml), plus root .bun-version
- **Passes when:** each of items 1-12 is marked fixed-upstream, untouched, or conflicting
  > accepted: 2026-12-03 items 1-12 all untouched upstream (ruling)
- **Passes when:** a rebase recommendation is stated (rebase now, wait, or never for this pin) and the app owner can act on it
  > accepted: 2026-12-03 recommendation: no rebase needed; cherry-pick cleanly onto W43 if merged; re-baseline on bun 1.4.3
- **Fails if:** the review relies on the PR titles or the handoff claim without reading the diff

## 🚶 Step-by-Step Checklist
- [x] Step 1: Fetch both PR heads read-only and list Lorcana paths changed -> target: scratch clone, no repo writes
  > evidence: git diff --shortstat 6de59de1c 792c38757 -- submodules/lorcana: empty; 6de59de1c..98974cc17: 1 file (+1/-1, lorcana CI bun version). Whole-repo: W42 998 files, W43 1832. (2026-12-03)
- [x] Step 2: Check each roadmap item (1-12) against the diffs -> target: ruling on this item
  > evidence: items 1-12 vs the W42/W43 diffs: all untouched (no Lorcana source or test changed), recorded in the ruling (2026-12-03)
- [x] Step 3: Write the rebase recommendation for the app owner -> target: ruling on this item
  > evidence: rebase recommendation recorded as a ruling: no rebase needed for Lorcana; re-baseline on bun 1.4.3 if moving to W43. (2026-12-03)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Read from the diffs (git fetch pull/233/head, pull/234/head; git diff of trees), not the titles. W42 792c38757 (parent 6de59de1c): 998 files, 0 under submodules/lorcana (agnostic-simulator 1350-file alpha-clash/grand-archive/cyberpunk work). W43 98974cc17 (parent 6de59de1c, so NOT a disjoint history this time): 1832 files, 1 under submodules/lorcana: .github/workflows/ci.yml bun-version 1.3.5 -> 1.4.3; root .bun-version 1.4.2 -> 1.4.3. No changed file outside lorcana references lorcana-engine or lorcana-cards. Items 1-12: all untouched upstream (none fixed, none conflicting); the hot files (composed-effect-resolver, planner, scry-effect, play-card, resolve-effect, triggered-abilities) are unchanged. The handoff claim "W42/W43 change no Lorcana rules" holds.
- **Ruling (2026-12-03, claude):** Rebase recommendation for the app owner: no need to rebase for Lorcana. W42/W43 add nothing to Lorcana rules or cards; the current stack (febf86cc6 + fixes) stays valid. If upstream merges W43, every fix branch cherry-picks onto it unchanged (W43 is a direct child of 6de59de1c). One thing to watch: W43 moves the repo to bun 1.4.3; re-run the 29 + 2 baseline on bun 1.4.3 before moving the pin to a W43-based stack.
