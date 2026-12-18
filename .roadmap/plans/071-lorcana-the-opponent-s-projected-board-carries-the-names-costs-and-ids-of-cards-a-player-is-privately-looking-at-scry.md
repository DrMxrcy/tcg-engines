---
id: 71
title: Lorcana: the opponent's projected board carries the names, costs and ids of cards a player is privately looking at (scry and deck search)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
---

# 🐛 Plan 71: Lorcana: the opponent's projected board carries the names, costs and ids of cards a player is privately looking at (scry and deck search)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On ink/app 0d034abf7 and upstream 6de59de1, while player one resolves a private scry, player two's and the spectator's projected boards carry the looked-at cards' names, costs and instance ids (pendingEffects payload and selectionContext.revealedCards); deck-search candidate ids leak the same way through bagEffects (audit repro r7-scry-leak known-fail).
- **Expected:** only the chooser's projection carries the private selection; other viewers see that a choice is pending, nothing about the cards.
- **Repro steps:** play a character whose play trigger scries 2 (or optionally searches the deck); read JSON.stringify(asPlayerTwo().getBoard()) and getBoard("spectator"). Tests: lorcana-engine/src/runtime-game/project-board.test.ts "private selection is hidden from players who are not choosing (BUG-71)".

## 🩺 Root Cause
- **Culprit:** runtime-game/project-board.ts projectLorcanaBoardView: pendingEffects payload/selectionContext and bagEffects selectionContext were projected unfiltered to every viewer.
- **Why:** the only payload sanitizer (sanitizeProjectedBagPayload) dropped subjectCardId alone; selection contexts were never filtered by viewer.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 2026-12-18 stack ee959f6a7: audit repro r7-scry-leak FIXED; engine tests assert no names or ids in opponent and spectator boards, chooser board keeps them
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1 with project-board.ts reverted: the 2 new BUG-71 tests fail; with fix 16/0 in project-board.test.ts
- **Fails if:** the chooser's projection changes, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fivem ink/app 0d034abf7 + upstream 6de59de1: r7-scry-leak fails, p2 board contains ZZSecretTopName, ZZSecondName and both deck ids via pendingEffects payload.selectionContext.revealedCards (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: 4efcac444 project-board.ts redactHiddenCardReferences for non-chooser, non-judge viewers on pendingEffects payload/selectionContext and bagEffects payload/selectionContext; 987b3ab2b Object.hasOwn (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix branch engine 1373/2 cards 10537/36 vs upstream 1371/2 10537/36 (+2 new tests): 0 new; tsc 0; verifier PARTIAL (no leak or contract break; hasOwn hardening applied) (2026-12-18)

## 🎯 Target Scope & Boundaries
- **Core objective:** selection-context builds revealedCards with labels; project-board spreads pending effects and bag payloads into every viewer's board. The app already strips non-chooser payloads (board-masks.ts:346), so this is defense in depth and an upstream-worthy fix.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/resolution/action-effects/selection-context.ts:716-744`, `runtime-game/project-board.ts` (pendingEffects/bagEffects), search-deck candidate ids (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r7-scry-leak.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** the non-chooser's projection has no labels, costs or card ids of privately looked-at cards
- **Passes when:** the chooser's projection is unchanged (app decision UI still works)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-projection-hides-private-selection` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem stack 0d034abf7: r7-scry-leak known-fail confirmed (opponent board has names and ids); ruling recorded (2026-12-18)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: root cause project-board.ts projects pending/bag selection unfiltered; covers every private selection (scry, deck search, look-at-hand); ruling recorded (2026-12-18)
- [x] Step 3: Fix on `fix/lorcana-projection-hides-private-selection`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-projection-hides-private-selection 4efcac444 + 987b3ab2b (pushed); 2 new tests in runtime-game/project-board.test.ts: 2 fail before, pass after (2026-12-18)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fix branch engine 1373/2 cards 10537/36 (0 new vs upstream); stack ee959f6a7 engine 1521/1, cards 10978/7 at 59be0bb04 (0 new vs 0d034abf7); tsc 0 x3; repro 6 fixed 0 regression; fuzz 1200 winners GATE PASS (2026-12-18)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app 0d034abf7 -> 59be0bb04 -> ee959f6a7 (fast-forward, pushed); handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engineer):** Fix in the projection, not per card: for non-chooser, non-judge viewers, project-board.ts drops every card reference the viewer cannot see from pending/bag payloads and selection contexts; chooser and judge views unchanged; LorcanaProjectedBoardView shape unchanged. Known limits (verifier): an owner still sees ids of their own deck in someone else's pending effect (owner visibility rule, rare); activeEffects and playerEffectSourceIds stay unfiltered (the app masks them).
