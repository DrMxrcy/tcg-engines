---
id: 77
title: Lorcana: the bot finds no candidate for several other choices and concedes (Taran - Magically Armed, Anna - Diplomatic Queen, Mamá Imelda, Friar Tuck, Touch the Sky, Transport Pod, Roller Bob, Gruesome and Grim)
type: bug
version: 0.1.3
status: planned
created: 2026-12-09
---

# 🐛 Plan 77: Lorcana: the bot finds no candidate for several other choices and concedes (Taran - Magically Armed, Anna - Diplomatic Queen, Mamá Imelda, Friar Tuck, Touch the Sky, Transport Pod, Roller Bob, Gruesome and Grim)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:**
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Final fuzz: 12 of the 41 concessions are not move-damage. Shapes: Taran - Magically Armed WEAKEN THE CAULDRON (choose up to 2 discard cards of one owner, 5 games: 120, 161, 303, 1012, 1086); Anna - Diplomatic Queen ROYAL RESOLUTION (optional pay 2 ink then a mode choice, 5 games: 710, 898, 920, 968, 1034); Mamá Imelda - No-Nonsense Ancestor (put 3 discard cards on the bottom or banish her, 532, 610); Friar Tuck - Priest of Nottingham (pending discard-choice for the opponent, 504, 1198); Touch the Sky (pending target-selection, 879); Transport Pod (optional move to location, 1070); Roller Bob - Sid's Toy (optional put 2 discard characters on the bottom, 1117); Gruesome and Grim (banish previous target, 286). Second fuzz (2026-12-10, mono-ink, single-set and unplayed-card decks) adds: Russell - Junior Wilderness Explorer and Roxanne - Concert Lover (optional "move another chosen character of yours to a location", 2052, 2075, 3204); Search for Clues (pending discard-choice for the player with the most cards, like Friar Tuck, 2087, 3258); Moana - Kakamora Leader (2704); more Anna, Taran, Mamá Imelda, Transport Pod, Roller Bob and Friar Tuck games (2133, 2694, 2692, 2683, 3235, 2649, 3315, 2608). For each shape, first check whether a human has a legal move from the snapshot: if not, it is an engine softlock (higher priority, split it out); if yes, it is a planner gap.
- **Out of scope:** the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 bot-game fuzz (1,200 games), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `automation/planner.ts` candidate building; snapshots on hp ${B_}~/ink-engine-audit/.runs/diag5-*/snap-<seed>.json${B_}
- **Repro:** `.roadmap/notes/audit-2026-12-09/repro/../harness/zz-audit-snapnames.test.ts + zz-audit-snapreplay.test.ts`
- **Downstream impact:** the app's bot games; the fuzz gate in CHORE-38.

## ✅ Acceptance
- **Passes when:** each shape classified engine-softlock vs planner-gap with a test
- **Passes when:** every snapshot yields at least one candidate and the bot does not concede
- **Passes when:** fuzz over the 12 seeds: 0 concessions
- **Passes when:** a test fails before the fix and passes after, on `fix/lorcana-bot-no-candidate-other-choices` cut from upstream main
- **Passes when:** full card and engine suites on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Load the saved snapshot and confirm the failure; build a minimal fixture -> target: test
- [ ] Step 2: Find the root cause -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-bot-no-candidate-other-choices` -> target: engine files
- [ ] Step 4: Full suites and check-types on hp; fuzz re-run on the listed seeds -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
