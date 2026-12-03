---
id: 13
title: Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase
type: chore
version: 0.1.0
status: planned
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
- **Passes when:** each of items 1-12 is marked fixed-upstream, untouched, or conflicting
- **Passes when:** a rebase recommendation is stated (rebase now, wait, or never for this pin) and the app owner can act on it
- **Fails if:** the review relies on the PR titles or the handoff claim without reading the diff

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Fetch both PR heads read-only and list Lorcana paths changed -> target: scratch clone, no repo writes
- [ ] Step 2: Check each roadmap item (1-12) against the diffs -> target: ruling on this item
- [ ] Step 3: Write the rebase recommendation for the app owner -> target: ruling on this item

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.
