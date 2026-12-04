---
id: 14
title: Post the Ambush! upstream issue (blocked on owner OK)
type: chore
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 14: Post the Ambush! upstream issue (blocked on owner OK)
> Type: chore · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Get the Ambush! bug upstream: cut a clean fix branch off upstream main, then, only after the owner says yes, post the issue (and the PR if the owner wants one). Draft: `.roadmap/notes/upstream-issue-draft-ambush.md` (copy of `/Users/jp/Desktop/Dev/tcg-engines/UPSTREAM-ISSUE-DRAFT.md`).
- **Out of scope:** Posting anything without the owner's explicit OK. The scry bug (upstream #235 already exists; only the automatic "referenced" line has been posted).

## 🏗️ Architectural Blueprint
- **Files to modify:** none on the fork main. New branch from upstream main (6de59de1 or newer): cherry-pick ad53549455a4b08a7024ab435f331a8ce61d852b. The commit is currently stacked on the fork pin de7debda, so the branch must be re-cut and its suites re-run; do not open an upstream PR from the stacked branch.
- **Downstream impact:** the app's pin already holds the fix (febf86cc6); upstream acceptance lets the app drop the fork commit later (item 15).

## ✅ Acceptance
- **Passes when:** a clean branch off upstream main holds only the Ambush! change (2 files) and its tests pass at that base
  > accepted: 2026-12-04 fix/lorcana-ambush-exerted-strength 03ff2a0a4: 2 files off 6de59de1c; Ambush 4 pass 0 fail; suites = baseline
- **Passes when:** the owner's OK is recorded as a ruling with `--by owner --approval` before anything is posted
  > accepted: 2026-12-04 ruling --by owner --approval recorded before posting
- **Passes when:** after the OK, the issue exists upstream and its URL is recorded on item 1
  > accepted: 2026-12-04 issue #240 posted; URL recorded on item 1
- **Fails if:** anything is posted upstream before the owner's OK, or the post names the app, its user or its infrastructure beyond what the draft says

## 🚶 Step-by-Step Checklist
- [x] Step 1: Cut a clean branch off upstream main with the Ambush! commit and re-run the Lorcana card and engine suites -> target: new fork branch, not main
  > evidence: fix/lorcana-ambush-exerted-strength 03ff2a0a4 = 6de59de1c + cherry-pick ad5354945 (2 files). hp bun: Ambush 2 pass 2 fail before, 4 pass 0 fail after; engine types 0; suites cards 10539/36, engine 1371/2 = baseline, 0 new. (2026-12-04)
- [x] Step 2: Ask the owner to approve posting the draft issue (and PR) -> target: owner ruling, waiting on owner
  > evidence: owner OK recorded as ruling --by owner --approval (2026-12-04) (2026-12-04)
- [x] Step 3: Post the issue after the OK and record its URL on item 1 -> target: TheCardGoat/tcg-engines issue
  > evidence: gh issue create: https://github.com/TheCardGoat/tcg-engines/issues/240 (and #241 for the BUG-7 seat question); body checked for app/user/infra names: none (2026-12-04)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-04, owner, approval):** Owner, 2026-12-04: "if you want to post it post it" - OK to post the Ambush! issue and the match-admission seat issue upstream (TheCardGoat/tcg-engines).
