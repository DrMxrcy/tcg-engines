---
id: 15
title: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit
type: chore
version: 0.1.0
status: active
created: 2026-12-03
---

# Plan 15: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit
> Type: chore · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Track whether upstream takes DrMxrcy/tcg-engines fixes, so the app can move its pin back to an upstream commit and empty `.tcg-engines-repo` (app RULES.md, "The way back"). Open upstream items: PR #236 (Jafar - Lamp Thief), PR #237 (match setup options for Pack Rush), issue #238 (Dodge! asks Ward and Evasive separately; damage moves; fork PR DrMxrcy/tcg-engines#1), issue #235 (scry planner, fixed in febf86cc6, issue still open), and item 14 once posted.
- **Out of scope:** Moving the app's pin (the app's own merge queue does that). Posting or commenting upstream without owner OK.

## 🏗️ Architectural Blueprint
- **Files to read:** each upstream public sync after W41 (`gh pr list -R TheCardGoat/tcg-engines`), looking for the fix content, not the PR numbers: a PR's number does not return in a sync (the sync has a new SHA).
- **Downstream impact:** when all fixes are upstream, tell the app owner; the app's RULES.md "Moving the pin" and "The way back" steps do the move.

## ✅ Acceptance
- **Passes when:** at each check, every tracked fix is recorded as in upstream (with the sync and SHA), open, or rejected
- **Passes when:** when all are in, the app owner is told the pin can return to upstream, naming the commit
- **Fails if:** the check relies on PR state alone instead of reading the sync's files

## 🚶 Step-by-Step Checklist
- [x] Step 1: Record today's state of #235, #236, #237, #238 and fork PR #1 -> target: ruling on this item
  > evidence: gh api issues 235-238 + fork PR 1: all open, none merged; W42/W43 sync trees have 0 Lorcana source changes (git diff). Recorded in ruling. (2026-12-03)
- [~] Step 2: After each new upstream public sync, re-check the fixes in its files -> target: ruling on this item (waiting until 2026-12-10: next upstream public sync (W44 or a merge of #233/#234): re-check its submodules/lorcana files for the #235-#238 fixes)
- [ ] Step 3: When every fix is upstream, hand the app owner the pin-back recommendation -> target: ruling on this item

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** State 2026-12-04 (gh api, read-only): #235 issue OPEN (scry planner; fix in fork stack febf86cc6); #236 PR OPEN, unmerged (Jafar - Lamp Thief), last update 2026-11-17; #237 PR OPEN, unmerged (Pack Rush options), 2026-11-17; #238 issue OPEN (Dodge!/damage moves), 2026-11-26; fork PR DrMxrcy#1 OPEN. Upstream syncs after W41: W42 #233 and W43 #234, both OPEN and unmerged; their trees carry no Lorcana source change (CHORE-13), so none of these fixes is in upstream yet. Last merged sync: W41 #232 (6de59de1c). Fixes found 2026-12-03/04 (BUG-5..29, branches local) are not upstream either and need owner OK to post.
- **Ruling (2026-12-04, claude):** 2026-12-04: also track upstream issues #240 (Ambush!, fix branch fix/lorcana-ambush-exerted-strength) and #241 (seat guard question). No new public sync since W43 (#234, open).
- **Ruling (2026-12-10, audit):** 2026-12-10 recheck: upstream main still 6de59de1 (W41); public syncs W42 #233 and W43 #234 still open PRs; issues #240, #241, #238, #235 and PRs #236, #237 have had no upstream response. Nothing to rebase; recheck after the next public sync.
