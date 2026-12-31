---
id: 412
title: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data
type: chore
version: 0.8.12
status: active
created: 2026-12-31
---

# Plan 412: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data
> Type: chore · Target: v0.8.12

## 🎯 Target Scope & Boundaries
- **Core objective:** On 2026-12-31 upstream replaced its public history with one commit, `6470c6fc2`, to remove player report data, and asked forks to delete or rebase the older history. Move our work onto that commit with every commit kept, and leave the report data behind.
- **Out of scope:** the W53 public sync (upstream PR 250), which gets its own item after it merges; moving the app's pin (the app does that); posting upstream.

## 🏗️ Architectural Blueprint
- **Files to create:** `.roadmap/notes/2026-12-31-history-reset-sha-map.md` (old to new SHA of every commit).
- **Files to modify:** the restored simulator files (`game-context.svelte.ts`, the fixture index), and the fixtures and tests that quoted reports.
- **Schema/interface changes:** none.
- **Downstream impact:** every SHA on `ink/app`, `ink/roadmap` and `ink/audit-suite` changes. The app's pin `d908535f0` is in the old history, so the old `ink/app` stays on the fork until the app moves.

## ✅ Acceptance
- **Passes when:** the engine, card, simulator, server adapter, interaction and types suites have 0 failures and no test is lost except those of the report fixtures upstream deleted.
- **Passes when:** no commit of the new branches contains a report file, a replay id or a quoted report, and none has `6de59de1` as an ancestor.
- **Fails if:** a commit of v0.8.11 is missing, or the engine behaves differently from `383f05f83`.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Back up every ref and rebase the three branches onto the reset on new local names -> target: `ink/app-reset`, `ink/roadmap-reset`, `ink/audit-suite-reset`
  > evidence: Backup bundles of all refs verified, the first restored in a test clone. 520 of 520, 320 of 320 and 32 of 32 commits kept; range-diff of ink/app: 514 patches unchanged, 6 differ by context or redaction. No deleted report file and no 6de59de1 in the new branches. (2026-12-31)
- [x] Step 2: Run all suites, type checks and 600 random games, and compare with v0.8.11 -> target: evidence on this item
  > evidence: fivem, e4e76d80b: engine 2132/0, cards 12494/0, server adapter 60/0, interaction 61/0, types 79/0, simulator 1618/0 in 386 files (v0.8.11: 1623; the 5 fewer are the route tests of deleted report fixtures). check-types of types, engine and cards clean; cards had 2 errors on 383f05f83, fixed here. On 150ccb01d: svelte-check gives the same errors as v0.8.11, and 600 real-card games (from 100000) have no fault. Bot games not rerun: runtime engine code is the same. (2026-12-31)
- [x] Step 3: With the owner's OK, push the new branches and hand the app the new SHA -> target: origin, app handoff note
  > evidence: ink/app-reset e4e76d80b, ink/roadmap-reset and ink/audit-suite-reset 9ac0a8f60 pushed as new branches, remote SHAs match. Handoff: .roadmap/notes/2026-12-31-app-pin-handoff-rebased-0.8.11-e4e76d80b.md. Double check before the push: 3,305 report and replay ids from the removed text, none in the new commits or trees; 140 bot games end the same as on 383f05f83; audit repros 232 pass and the same 8 fail on both. This replaces the note in step 2 that bot games were not rerun. (2026-12-31)
- [~] Step 4: After the app has moved its pin, and with the owner's OK, replace `main` and delete the old branches on the fork -> target: origin (waiting on: owner; since: 2026-12-31: the app moves its pin after v0.8.12 or v0.9.0)

## ⚖️ Rulings

- **Ruling (2026-12-31, owner):** 2026-12-31: the owner was asked to approve pushing the three new branches and answered to double-check everything and do what is needed. Read as OK for the push under new names only; replacing main, deleting branches and posting upstream still need their own OK.
- **Ruling (2026-12-31, owner):** The app does not move its pin yet: it moves after v0.8.12 or v0.9.0 is finished, to the ink/app-reset tip of that release. Until then the old branches and main on the fork stay as they are, and the backups stay in tcg-engines-work/archive; the owner copies them later.
