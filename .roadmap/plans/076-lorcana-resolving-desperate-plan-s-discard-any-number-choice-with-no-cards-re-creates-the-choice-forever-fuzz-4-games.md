---
id: 76
title: Lorcana: resolving Desperate Plan's "discard any number" choice with no cards re-creates the choice forever (fuzz: 4 games at the action limit)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
bugsFound: 99
---

# 🐛 Plan 76: Lorcana: resolving Desperate Plan's "discard any number" choice with no cards re-creates the choice forever (fuzz: 4 games at the action limit)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** Desperate Plan ("discard any number of cards, then draw that many") resolved with zero cards re-creates the same discard chooser forever, for a human (`targets: []`, no params) and the bot (`{}`) alike. On ink/app ebc122d49 all 7 action-limit fuzz seeds are this (2129, 2310, 2553, 2662, 2826, 3046, 3166; seed 2129 has 2,418 resolveEffect moves).
- **Expected:** choosing zero finishes the effect and draws 0; choosing N discards N and draws N.
- **Repro steps:** 008/actions/201-desperate-plan.test.ts "finishes the effect when zero cards are chosen from the discard chooser"; fuzz seeds above.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/resolve-effect.ts (~1333) empty-selection check.
- **Why:** the validator accepts an empty submission for a minimum-0 discard-choice, but the resolver's empty-selection path only covered target-selection, so targetSelectionResolved was never set; the discard handler saw no submission and discard-effect.ts opened the same chooser again.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-17 fuzz 1200 on ink/app+fix: the 7 Desperate Plan action-limit seeds now end with a winner (2129 -> 102 actions); human {targets: []} leaves 0 pending
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-17 201-desperate-plan.test.ts on 6de59de1 base: 'finishes the effect when zero cards are chosen' Expected length: 0 Received length: 1; passes on 0d87d97f7
- **Fails if:** a discard chooser with a minimum above 0 accepts an empty answer, or choosing N cards stops drawing N

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 201-desperate-plan.test.ts on 6de59de1 base: 'finishes the effect when zero cards are chosen' Expected length: 0 Received length: 1; passes on 0d87d97f7 (2026-12-17)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-desperate-plan-discard-loop 0d87d97f7: resolve-effect.ts +7/-2, test +17; focused Desperate Plan/Enchanted/Geppetto 10/0; src/runtime-moves 485/0 (verifier); vp lint 0 (2026-12-17)
- [x] Step 3: Verify suite is green
  > evidence: fivem: fix engine 1371/2 cards 10538/36 vs upstream 1371/2, 10537/36: 0 new failures; stack 48d43732d (= 98a41ff16 tree) engine 1519/1 cards 10970/7: 0 new; tsc 0 x3 (2026-12-17)

## 🎯 Target Scope & Boundaries
- **Core objective:** Fuzz seeds 264, 329, 779 and 787 (and 3226, 3233 in the second fuzz) hit the 2,500-action limit: the chooser sends resolveEffect with empty params for Desperate Plan's discard-choice (amount DISCARDED_COUNT, "discard any number of cards, then draw that many"), the move succeeds and a new identical pending effect appears. Discarding zero is legal, so the effect must finish (draw 0). Check whether a human gets the same loop.
- **Out of scope:** the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 bot-game fuzz (1,200 games), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card Desperate Plan (set 3 action); `runtime-moves/resolution/action-effects/discard-effect.ts`, resolveEffect / pending-action handling; snapshot at hp ${B_}~/ink-engine-audit/.runs/diag6-*/snap-<seed>.json${B_}
- **Repro:** `.roadmap/notes/audit-2026-12-09/repro/../harness/zz-audit-diag.test.ts (FUZZ_SEEDS=264,329,779,787)`
- **Downstream impact:** the app's bot games; the fuzz gate in CHORE-38.

## ✅ Acceptance
- **Passes when:** resolving with zero cards chosen finishes the effect and draws 0
- **Passes when:** choosing N cards discards N and draws N
- **Passes when:** the four seeds finish without the action limit
- **Passes when:** a test fails before the fix and passes after, on `fix/lorcana-desperate-plan-discard-loop` cut from upstream main
- **Passes when:** full card and engine suites on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [x] Step 1: Load the saved snapshot and confirm the failure; build a minimal fixture -> target: test
  > evidence: fivem ink/app ebc122d49: {} / {targets: []} / no params each succeed and leave 1 new pending discard-choice (loop, human too); 7 action-limit seeds end with pending Desperate Plan; minimal fixture in 201-desperate-plan.test.ts (2026-12-17)
- [x] Step 2: Find the root cause -> target: ruling on this item
  > evidence: root cause resolve-effect.ts ~1333 empty-selection check limited to target-selection; discard-effect.ts:268-311 re-opens the chooser; ruling 2026-12-17 (2026-12-17)
- [x] Step 3: Fix on `fix/lorcana-desperate-plan-discard-loop` -> target: engine files
  > evidence: fix/lorcana-desperate-plan-discard-loop 0d87d97f7: resolve-effect.ts +7/-2, test +17; focused Desperate Plan/Enchanted/Geppetto 10/0; src/runtime-moves 485/0 (verifier); vp lint 0 (2026-12-17)
- [x] Step 4: Full suites and check-types on hp; fuzz re-run on the listed seeds -> target: suite run
  > evidence: fivem stack +fix: engine 1519/1, cards 10970/7 (0 new); tsc 0; repro 240/218/19, 0 regression; fuzz 1200 GATE PASS: action-limit 7 -> 0 (all Desperate Plan seeds end with a winner), concessions 13 unchanged (2026-12-17)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app ebc122d49 -> 98a41ff16 (cherry-pick -x of 0d87d97f7, same tree as the gated 48d43732d) pushed with fix/lorcana-desperate-plan-discard-loop; handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-17)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Fuzz on stack a95906d9b (2026-12-11): 9 action-limit games, seeds 2129 2310 2524 2553 2662 2808 2826 3046 3166 (baseline same seeds: 6). Not yet split between BUG-73 (location loop) and BUG-76 (Desperate Plan); diagnose with harness/diagnostics when this item starts.
- **Ruling (2026-12-17, agent):** Engine softlock, not a planner gap: a minimum-0 discard-choice resolved with no cards re-opened itself (human and bot). Fix in resolve-effect.ts: the empty-selection path also covers a pending discard-choice (pending kind and selection-context kind) whose minimum is 0. Minimum >0 unchanged (validator still rejects empty, resolve-effect.ts:899-917). Census (amount DISCARDED_COUNT with chosen: the only source of a minimum-0 discard chooser): Desperate Plan 008-201, Desperate Plan Enchanted 008-222, Geppetto - Skilled Craftsman 008-174 (accept, choose 0 items: 0 lore, verified by probe). Opponent-chosen discards (Friar Tuck, Search for Clues) have a positive minimum: unaffected. No rules question (engine already sets minSelections 0; zero is legal, cf. CR 2.2.2.1 'any number'). Plan seeds 264/329/779/787 were from the 78dab91a0 fuzz range; the current-pin equivalents are the 7 seeds 2129..3166, all fixed. Verifier (sonnet) PARTIAL: correct, no wrong firing found; open items were the fuzz and suites, run by the parent.
