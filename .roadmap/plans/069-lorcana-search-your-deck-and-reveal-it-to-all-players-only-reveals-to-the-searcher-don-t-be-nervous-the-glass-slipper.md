---
id: 69
title: Lorcana: "search your deck … and reveal it to all players" only reveals to the searcher (Don't Be Nervous, The Glass Slipper, Minnie Mouse - Drum Major and 6 more)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
bugsFound: 94
---

# 🐛 Plan 69: Lorcana: "search your deck … and reveal it to all players" only reveals to the searcher (Don't Be Nervous, The Glass Slipper, Minnie Mouse - Drum Major and 6 more)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On ink/app 1b0098659 and upstream 6de59de1, search-deck effects with reveal open a reveal window visible only to the searcher (visibleTo ["player_one"]); the opponent's board never shows the card (audit repro r4-search-reveal: 3 fail on both).
- **Expected:** CR 6.1.14.1: a revealed card is shown to all players, so the opponent's view shows it.
- **Repro steps:** play Don't Be Nervous, activate The Glass Slipper, or Shift Minnie Mouse - Drum Major and accept; read getBoard("playerTwo").cards[id]. Tests: 012/actions/065-dont-be-nervous.test.ts, 007/items/044-the-glass-slipper.test.ts, 005/characters/015-minnie-mouse-drum-major.test.ts, 008/characters/005-antonio-madrigal-friend-to-all.test.ts; privacy control 005/characters/159-merlin-intellectual-visionary.test.ts.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/search-deck-effect.ts:140 (reveal([card], [cardPlayed.playerId])); Antonio Madrigal - Friend to All (008-005) card data lacks reveal: true.
- **Why:** the search reveal passed the searcher as the only viewer, unlike every other true reveal in the engine ("all").

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 2026-12-18 stack 3e2836781: audit repro r4-search-reveal 3 FIXED; opponent board shows the card in 4 card tests
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1 without the fix: DBN, Glass Slipper, Minnie tests fail (3), Antonio fails without the flag; after: all pass (26/0 + 5/0)
- **Fails if:** a search that does not say reveal becomes visible to the opponent, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fivem ink/app 1b0098659 and upstream 6de59de1: audit repro r4-search-reveal 0 pass / 3 fail, window visibleTo ["player_one"], opponent board has no entry for the card (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: fix 7d69f5db6 search-deck-effect.ts:140 reveal([card],[searcher]) -> "all"; Antonio 008-005 reveal flag added (b6a0705cb); 4 files +122 tests (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix branch: engine 1371/2 cards 10542/36 vs upstream 1371/2 10537/36: 0 new failures; tsc 0 x3; verifier PARTIAL (fix sound; never-expiring window flagged, follow-up bug) (2026-12-18)

## 🎯 Target Scope & Boundaries
- **Core objective:** CR 6.1.14.1. search-deck calls reveal with the searcher only; every other true reveal uses "all".
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `search-deck-effect.ts:140` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r4-search-reveal.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** the opponent's view shows the revealed card for the 9 printings that say "reveal"
- **Passes when:** searches that do not say reveal stay private
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-search-deck-reveal-to-all` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem 1b0098659 + upstream: r4-search-reveal 3 fail (DBN, Glass Slipper, Minnie); ruling recorded (2026-12-18)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: root cause search-deck-effect.ts:140; census 11 search-deck printings with reveal text (10 flagged + Antonio unflagged); Merlin private; ruling recorded (2026-12-18)
- [x] Step 3: Fix on `fix/lorcana-search-deck-reveal-to-all`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-search-deck-reveal-to-all 7d69f5db6 + b6a0705cb (pushed); new tests in 065-dont-be-nervous, 044-the-glass-slipper, 015-minnie-mouse-drum-major, 005-antonio-madrigal, 159-merlin (control): 3+1 fail before, 26+5 pass after (2026-12-18)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fivem fix branch engine 1371/2 cards 10542/36 (upstream 1371/2 10537/36), stack 3e2836781 engine 1519/1 cards 10978/7 (stk 1519/1 10973/7): 0 new; tsc 0 x3; repro 3 fixed 0 regression; fuzz 1200 winners GATE PASS (2026-12-18)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app 1b0098659 -> b7b053528 -> 3e2836781 (fast-forward, pushed; Antonio test-file conflict resolved by keeping both blocks); handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engineer):** Root cause search-deck-effect.ts:140 passed the searcher as the only viewer; fix uses "all" (CR 6.1.14.1). Census: 11 search-deck printings say reveal; 10 had the flag, Antonio Madrigal - Friend to All lacked it (added on the same branch, same symptom). Alma (004-002) flag comes from BUG-60 on the stack. Merlin (no reveal) stays private. Reveal window keeps the pre-existing no-expiry pattern; follow-up bug filed.
