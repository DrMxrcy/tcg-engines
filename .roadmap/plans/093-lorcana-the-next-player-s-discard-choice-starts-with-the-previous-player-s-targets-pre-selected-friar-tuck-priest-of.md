---
id: 93
title: Lorcana: the next player's discard-choice starts with the previous player's targets pre-selected (Friar Tuck - Priest of Nottingham, Search for Clues)
type: bug
version: 0.1.3
status: done
created: 2026-12-17
foundIn: 77
bugsFound: 95
---

# 🐛 Plan 93: Lorcana: the next player's discard-choice starts with the previous player's targets pre-selected (Friar Tuck - Priest of Nottingham, Search for Clues)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** BUG-77 diag seed 2029/2087 on ink/app 98a41ff16: after player one chooses, player two's pending discard-choice carries player one's card in resolutionInput.targets and selectionContext.currentSelection, so a human player two sees the opponent's card pre-selected (illegal for them). The bot now copes (BUG-77 B); the engine should start each player's choice empty.
- **Expected:** Each player's discard choice starts empty: player two's pending discard-choice carries none of player one's cards in `resolutionInput.targets`, `currentTargets` or `selectionContext.currentSelection`, and player two discards exactly the cards they pick.
- **Repro steps:** Play Search for Clues or Friar Tuck - Priest of Nottingham so both players must discard; player one answers; read player two's pending effect. On upstream 6de59de1c it holds player one's discarded card ids (also reproduced in fuzz seeds 2029/2087 on ink/app).

## 🩺 Root Cause
- **Culprit:** `lorcana-engine/src/runtime-moves/resolution/action-effects/discard-effect.ts` `resolveDiscardEffect` (each-player loop).
- **Why:** After discarding player one's chosen cards, the loop builds player two's `discard-choice` pending from the same `resolutionInput`, so the previous chooser's targets ride along. Fix: cards discarded earlier in the pass are stripped from the next player's pending copy (targets, currentTargets, currentSelection), as `for-each-opponent-effect.ts` already does per opponent.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 Search for Clues and Friar Tuck: player two's pending has no player-one ids in resolutionInput.targets/currentTargets/currentSelection (server state and projected board); player two discards exactly their own picks; fuzz seeds 2029/2087 winners
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1c both new tests fail (targets [t000012,t000013] / t000012 instead of []); with fix 7/7
- **Fails if:** a chosen-player discard or a same-chooser sequence loses its selection, the engine/card suites gain a failure against the upstream or stack baselines, or the 1200-game fuzz gains a concede.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 new tests fail on upstream 6de59de1c (5 pass / 2 fail) (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: defc0b51b: discard-effect.ts strips cards discarded earlier in the pass from the next player's pending; card files 7/7 (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix defc0b51b (branch fix/lorcana-discard-choice-fresh-selection, from 6de59de1c): engine 1371/2, cards 10539/36, 0 new vs upstream; tsc 3/3 ok. Stack ink/app 591e5a1f4: engine 1525/1, cards 10990/7, 0 new vs 5d53c8587; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** Each player's choice in an each-player discard is their own: the next chooser's pending starts without the previous chooser's discarded cards (no preselection, no hand-information leak).
