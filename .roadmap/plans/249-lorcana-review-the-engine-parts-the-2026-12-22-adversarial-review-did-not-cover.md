---
id: 249
title: Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
type: chore
version: 0.8.3
status: planned
created: 2026-12-23
---

# Plan 249: Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
> Type: chore · Target: v0.8.3

## 🎯 Target Scope & Boundaries
- **Core objective:** Read the parts the review skipped or only skimmed, and file one bug per proven defect.
- **Out of scope:** Fixes; other games; the simulator.

## 🏗️ Architectural Blueprint
- **Files to create:** a findings note in .roadmap/notes/review-2026-12-22/
- **Files to modify:** none
- **Schema/interface changes:** none
- **Downstream impact:** new bug items only

## ✅ Acceptance
- **Passes when:** the note names every file below as read, with its findings or "no issues found"
- **Passes when:** every HIGH or MEDIUM finding has a test that fails on fivem, or is marked as not reproduced
- **Fails if:** a finding is reported without a file, line and traced path

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Read the resolver files: composed-effect-resolver.ts (about 65% unread), selection-context.ts, resolve-bag.ts, search-deck, put-under, reveal-and-route -> target: findings note
- [ ] Step 2: Read target-analysis.ts, target-resolver.ts, optional-skip-analysis.ts and resolve-variable-amount.ts -> target: findings note
- [ ] Step 3: Trace whether public logs carry IDs of cards chosen from a hand (resolve-effect.ts:451, resolve-bag.ts:255), up to the app -> target: findings note
- [ ] Step 4: Read project-board.ts:990-1242, client-engine.ts, security.ts, persistence.ts, replay.ts and lorcana-server-adapter -> target: findings note
- [ ] Step 5: Check the lockfile, patches and ci-check.sh, and look for tests that cannot fail -> target: findings note
- [ ] Step 6: Reproduce the findings and file a bug for each -> target: roadmap items
