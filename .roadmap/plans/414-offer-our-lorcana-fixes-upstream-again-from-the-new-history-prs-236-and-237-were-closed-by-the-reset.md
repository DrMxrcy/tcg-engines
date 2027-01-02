---
id: 414
title: Offer our Lorcana fixes upstream again from the new history (PRs 236 and 237 were closed by the reset)
type: chore
version: 1.0.0
status: planned
created: 2026-12-31
---

# Plan 414: Offer our Lorcana fixes upstream again from the new history (PRs 236 and 237 were closed by the reset)
> Type: chore · Target: v1.0.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Our upstream PRs 236 (Jafar - Lamp Thief) and 237 (match rule options for Pack Rush) are closed and unmerged. Their branches were on the old history and are deleted. Decide whether to offer these fixes, and others from `ink/app`, again from the new history.
- **Out of scope:** posting anything without the owner's OK for that exact text.

## 🏗️ Architectural Blueprint
- **Files to read:** upstream issues 235, 238, 240 and 241 (open on 2026-12-31); the fixes on `ink/app`, through `.roadmap/notes/2026-12-31-history-reset-sha-map.md`.
- **Branches:** one `fix/lorcana-<slug>` per rule, cut from the newest upstream `main` (`6470c6fc2` or the merged W53 sync), by cherry-pick from `ink/app`. Never from the old history.
- **Downstream impact:** none for the app; it takes engine code from `ink/app`.

## ✅ Acceptance
- **Passes when:** each branch has one rule and its test, passes on upstream `main` without the rest of `ink/app`, and does not have `6de59de1` as an ancestor.
- **Fails if:** anything is posted upstream without a recorded owner approval.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Owner decides which fixes to offer, and whether to wait for the W53 sync (#413) -> target: ruling on this item
- [ ] Step 2: Cut and test one clean branch per chosen fix, with a draft text for each PR -> target: `fix/lorcana-*`, `.roadmap/notes/`
- [ ] Step 3: With the owner's approval, open the PRs -> target: upstream

## Merged from #89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps

- [~] Step 1: After each new upstream public sync, re-check the fixes in its files -> target: ruling on this item (waiting until 2027-01-07: next upstream public sync (W44 or later, or a merge of #233/#234): re-check its submodules/lorcana files for the #235-#238 fixes)
- [ ] Step 2: When every fix is upstream, hand the app owner the pin-back recommendation -> target: ruling on this item

## ⚖️ Rulings

- **Ruling (2027-01-02, agent):** Plan 89 is folded into this item: PRs 236 and 237 were closed by the history reset, so only the upstream fixes that we offer again still need tracking.
