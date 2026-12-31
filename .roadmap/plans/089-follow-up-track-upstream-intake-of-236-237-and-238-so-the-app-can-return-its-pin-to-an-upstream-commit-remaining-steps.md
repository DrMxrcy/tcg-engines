---
id: 89
title: Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps
type: chore
version: 1.0.0
status: planned
created: 2026-12-12
follow_up_of: 15
---

# Plan 89: Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps
> Type: chore · Target: v0.1.2 · Follow-up of #15

## 🎯 Target Scope & Boundaries
- **Core objective:** #15 was split by `retarget --split`: its ticked steps complete it in v0.1.0, the open ones moved here. Finish the step(s) carried over from #15 Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit ([plan](015-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit.md)); that plan's spec defines them.
- **Out of scope:** anything #15 already shipped.

## ✅ Acceptance
- **Passes when:** every step below is verified as #15's plan specifies.
- **Fails if:** a step is ticked before its verification actually ran.

## 🚶 Step-by-Step Checklist
- [~] Step 1: After each new upstream public sync, re-check the fixes in its files -> target: ruling on this item (waiting until 2027-01-07: next upstream public sync (W44 or later, or a merge of #233/#234): re-check its submodules/lorcana files for the #235-#238 fixes)
- [ ] Step 2: When every fix is upstream, hand the app owner the pin-back recommendation -> target: ruling on this item

## ⚖️ Rulings

- **Ruling (2026-12-12, claude):** 2026-12-12 recheck (gh api, read-only): upstream main still 6de59de1c (W41 #232); W42 #233 and W43 #234 still open; #235, #238, #240, #241 open; PRs #236, #237 open and unmerged; no upstream activity since 2026-12-04. No new public sync, nothing to rebase. Split from CHORE-15 so v0.1.0 and v0.1.1 could be released.
- **Ruling (2026-12-20, engine):** 2026-12-20: checked upstream main via ls-remote: still 6de59de1 (Public sync 2026-W41). No new public sync, so nothing to re-check; step 1 stays waiting.
- **Ruling (2026-12-24, agent):** 2026-12-24 recheck (ls-remote and gh, read-only): upstream main is still 6de59de1 (Public sync 2026-W41). #236 and #237 are open and unmerged; #235, #238, #240 and #241 are open. The open sync PRs carry none of our fixes: W42 (#233) changes no file under submodules/lorcana, W43 (#234) changes one line there (the bun version in ci.yml). Nothing to re-check, so step 1 stays waiting. New check date in two weeks.
- **Ruling (2026-12-31, agent):** 2026-12-31 recheck (gh, read-only): upstream main is now 6470c6fc2, a history reset, not a sync. PRs 236 and 237 are closed and unmerged; issues 235, 238, 240 and 241 are open. The W53 sync (PR 250, 923e17fc8) is open and does not contain the fixes of 236 and 237. Taking the sync is #413; offering the fixes again is #414.
