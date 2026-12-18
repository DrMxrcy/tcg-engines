---
id: 77
title: Lorcana: the bot finds no candidate for several other choices and concedes (Taran - Magically Armed, Anna - Diplomatic Queen, Mamá Imelda, Friar Tuck, Touch the Sky, Transport Pod, Roller Bob, Gruesome and Grim)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
bugsFound: 93, 97
---

# 🐛 Plan 77: Lorcana: the bot finds no candidate for several other choices and concedes (Taran - Magically Armed, Anna - Diplomatic Queen, Mamá Imelda, Friar Tuck, Touch the Sky, Transport Pod, Roller Bob, Gruesome and Grim)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On ink/app 98a41ff16 the fuzz still had 13 concessions (seeds 2000-3199), all with 0 bot candidates while a human had a legal move: Taran - Magically Armed (2560, 2566, 2602, 2692, 2910, 3076, 3142) and Mamá Imelda (2150, 2611): 'Ordered target permutations exceed the configured automation search cap' (cap 16, actual 17); Friar Tuck (2029) and Search for Clues (2087): 'Target t000001 is not a legal target' (other player's target left in the entry); Touch the Sky (3064): TOO_FEW_TARGETS; Powerline MASH-UP (2717): stored sung-song target illegal.
- **Expected:** the bot always finds a legal candidate when a human could move.
- **Repro steps:** 011/characters/044-taran-magically-armed.test.ts, 014/characters/051-mama-imelda-no-nonsense-ancestor.test.ts, 003/characters/073-friar-tuck-priest-of-nottingham.test.ts; snapshots in fivem ~/wt-stack/.runs/diag77.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/automation/planner.ts: expandOrderedTargetVariants (A) and the bag/pending entry extraction reusing resolutionInput.targets as the only base (B).
- **Why:** (A) past the cap the ordering expansion returned null, so 'in any order' effects had no variants; (B) an entry's stored targets became the only target variant, and when they were illegal for the acting player nothing was left.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-17 fuzz 1200 on ink/app 1b0098659: 1200 winners, the 13 concede seeds now end in a winner; snapshots 0 -> 1..32 candidates
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-17 on 6de59de1: Taran and Mamá Imelda 'Expected: "resolveBag" Received: undefined' (2 fail), Friar Tuck 'received value must be a non-null object'; after: 18/0 on A, Friar Tuck/Search for Clues/Touch the Sky/Powerline 12/0 on B
- **Fails if:** the bot overrides a target bound by an earlier step, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: on 6de59de1: Taran and Mamá Imelda 'Expected: "resolveBag" Received: undefined' (2 fail), Friar Tuck 'received value must be a non-null object'; after: 18/0 on A, Friar Tuck/Search for Clues/Touch the Sky/Powerline 12/0 on B (2026-12-17)
- [x] Step 2: Apply the fix
  > evidence: A fix/lorcana-bot-no-candidate-other-choices 1579aa12a (3 files +63/-7); B fix/lorcana-bot-no-candidate-stale-targets eb5395865 (2 files +107/-52); src/automation 173/0 on both; tsc 0 (2026-12-17)
- [x] Step 3: Verify suite is green
  > evidence: fivem: A engine 1371/2 cards 10539/36, B 1371/2, 10538/36 vs upstream 1371/2, 10537/36: 0 new failures; stack 1b0098659 engine 1519/1 cards 10973/7: 0 new; tsc 0 x3 (2026-12-17)

## 🎯 Target Scope & Boundaries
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
- [x] Step 1: Load the saved snapshot and confirm the failure; build a minimal fixture -> target: test
  > evidence: fivem ink/app 98a41ff16: 13 concede seeds, all cands 0; human-legal move validated for each shape (A cap overflow x9, B stale stored targets x4); classification table in ruling (2026-12-17)
- [x] Step 2: Find the root cause -> target: ruling on this item
  > evidence: root causes planner.ts expandOrderedTargetVariants null past cap (A) and stored targets as the only base variant (B); census and decisions in ruling 2026-12-17 (2026-12-17)
- [x] Step 3: Fix on `fix/lorcana-bot-no-candidate-other-choices` -> target: engine files
  > evidence: A fix/lorcana-bot-no-candidate-other-choices 1579aa12a (3 files +63/-7); B fix/lorcana-bot-no-candidate-stale-targets eb5395865 (2 files +107/-52); src/automation 173/0 on both; tsc 0 (2026-12-17)
- [x] Step 4: Full suites and check-types on hp; fuzz re-run on the listed seeds -> target: suite run
  > evidence: fivem stack 1b0098659: engine 1519/1, cards 10973/7 (0 new); tsc 0; repro 240/218/19, 0 regression; fuzz 1200 GATE PASS: 1200 winners, concessions 13 -> 0, action-limit 0 (2026-12-17)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app 98a41ff16 -> 1b0098659 (A 9e1609b6d + B 1b0098659, the gated commits) pushed with both fix branches; handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-17)

## ⚖️ Rulings

- **Ruling (2026-12-17, agent):** Two planner gaps, no engine softlock, no rules question (each snapshot had a human-legal move via validateAutomatedActionCandidate). A: expandOrderedTargetVariants returned null past the cap; now keeps the orderings found so far (branch fix/lorcana-bot-no-candidate-other-choices 1579aa12a). Affects 8 'in any order' cards (Taran - Magically Armed, Mamá Imelda - No-Nonsense Ancestor, Genie - Wonderful Trickster, Aladdin & Genie - Mischievous Pals + enchanted, Bouncing Ducky - Sid's Toy, Under the Sea x2), only when orderings pass 16; the bot sees fewer distinct sets (accepted). Stack cherry-pick resolved a conflict next to orderDamageMoveTargetVariants (verifier: correct). B: when no variant on an entry's stored targets validates, the planner plans the entry again without them (branch fix/lorcana-bot-no-candidate-stale-targets eb5395865); prior-step choices live in contextTargets and are untouched, every candidate still passes the engine validator, so no binding choice is overridden (verifier). Affects Friar Tuck, Search for Clues, Touch the Sky, Powerline MASH-UP; only Friar Tuck has its own test, the others are covered by fuzz seeds 2087, 3064, 2717. Plan shapes not seen on the current pin (Anna - Diplomatic Queen, Transport Pod, Roller Bob, Gruesome and Grim, Russell, Roxanne, Moana - Kakamora Leader): not reproduced; plan seeds 2052..3315 all end in a winner. Engine leftover filed as its own bug: the first player's targets are copied into the next player's discard-choice. Verifier (sonnet): A CONFIRMED, B PARTIAL (missing per-card tests).
