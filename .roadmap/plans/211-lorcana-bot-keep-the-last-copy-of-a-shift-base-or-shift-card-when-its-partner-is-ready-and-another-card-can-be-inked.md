---
id: 211
title: Lorcana bot: keep the last copy of a Shift base or Shift card when its partner is ready and another card can be inked
type: feature
version: 0.7.0
status: done
created: 2026-12-22
---

# Plan 211: Lorcana bot: keep the last copy of a Shift base or Shift card when its partner is ready and another card can be inked
> Type: feature · Target: v0.7.0

## 🎯 Target Scope & Boundaries
- **Core objective:** when the default bot (`board-control-lore-race`) inks a card, it prefers one that keeps every live Shift pair: the last copy of a Shift card whose base is in hand or in play, and the only base of a Shift card in hand.
- **Out of scope:** when to ink (the order of actions stays), songs, tribal cards, the mulligan, the search bot and the deck-aware bots (measured: they win slightly less with it).

## 🏗️ Architectural Blueprint
- **Files to create:** `automation/strategy/shift-lines.ts` and its test.
- **Files to modify:** `automation/default-strategy.ts`, `automation/strategy/index.ts`.
- **Schema/interface changes:** none; a decision trace may carry the extra heuristic `inkKeepsShiftLine`.
- **Downstream impact:** the app's bot opponents and simulations choose other ink cards, so simulation labels must be measured again.

## ✅ Acceptance
- **Passes when:** the bot inks another card before either half of a live pair, may ink spare copies, and still inks half a pair when nothing else can be inked.
  > accepted: 2026-12-22 strategy/shift-lines.test.ts 5 pass; 81d1b2390, self-reviewed
- **Passes when:** `strategy/shift-lines.test.ts`, the engine suite and the card suite at baseline; broken pairs drop clearly in 3,200 paired matches.
  > accepted: 2026-12-22 3,200 paired matches with Shift decks: win share 0.532 (se 0.003; first seat 0.540, second seat 0.524), pairs broken 140 vs 4,177; 800 plain pairs 0.500; deck-aware bot 0.492 (se 0.003, rerun on e0428a6c9), so left off there; final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Fails if:** the new bot wins less than the old one in those matches, played from both seats.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Prefer ink that keeps live Shift pairs, with tests -> target: `strategy/shift-lines.ts`
  > evidence: strategy/shift-lines.test.ts 5 pass; 81d1b2390, self-reviewed (2026-12-22)
- [x] Step 2: Measure the new bot against the old one from both seats -> target: this plan
  > evidence: 3,200 paired matches with Shift decks: win share 0.532 (se 0.003; first seat 0.540, second seat 0.524), pairs broken 140 vs 4,177; 800 plain pairs 0.500; deck-aware bot 0.492 (se 0.003, rerun on e0428a6c9), so left off there (2026-12-22)
