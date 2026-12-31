---
id: 413
title: Take the upstream public sync 2026-W53 (upstream PR 250) into ink/app after it merges
type: chore
version: 1.0.0
status: planned
created: 2026-12-31
---

# Plan 413: Take the upstream public sync 2026-W53 (upstream PR 250) into ink/app after it merges
> Type: chore · Target: v1.0.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Move `ink/app` onto the next upstream public sync, 2026-W53 (https://github.com/TheCardGoat/tcg-engines/pull/250), once it is merged, with every one of our fixes kept.
- **Out of scope:** the app's pin (the app moves it), other games' code, posting upstream. Do not start before the sync is merged: its head can still change.

## 🏗️ Architectural Blueprint
- **What we know (read on 2026-12-31, head `923e17fc8`, open and not merged):** about 20,646 changed files. It does not contain our fixes from PRs 236 and 237. A trial merge with the old `ink/app` gave 78 conflicts. It removes `lorcana-simulator`.
- **Files to modify:** the files in conflict; list them again on the merged commit.
- **Decision needed first:** what replaces `lorcana-simulator`. Our release check runs its 1,618 tests, and the app may import from it. Read-only check of the app's imports, then ask the owner.
- **Downstream impact:** large. A release of its own, with its own app handoff. Take a new backup of every ref first.

## ✅ Acceptance
- **Passes when:** every commit of ours is in the new branch or listed as already in the sync, with the reason.
- **Passes when:** the engine, card, server adapter, interaction and types suites have 0 failures, and each lost test is explained.
- **Passes when:** paired bot games and random games with real cards show no new difference or fault.
- **Fails if:** player report data comes back, or the work starts from an unmerged sync.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: After the merge, compare the sync with `6470c6fc2` for the Lorcana and shared packages, and list what the app imports from removed packages -> target: `.roadmap/notes/`
- [ ] Step 2: Owner decides what happens to `lorcana-simulator` and which release takes the sync -> target: ruling on this item
- [ ] Step 3: Back up every ref, rebase on a branch of its own and resolve the conflicts -> target: `sync/2026-w53`
- [ ] Step 4: Run all suites, type checks, bot games and random games on fivem against the `ink/app` tip before the sync -> target: evidence on this item
- [ ] Step 5: Land it on `ink/app` and write the app handoff -> target: `ink/app`, `.roadmap/notes/`
