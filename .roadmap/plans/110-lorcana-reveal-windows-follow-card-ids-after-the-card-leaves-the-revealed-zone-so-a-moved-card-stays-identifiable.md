---
id: 110
title: Lorcana: reveal windows follow card ids after the card leaves the revealed zone, so a moved card stays identifiable (Mirabel song put on deck, Hades inkwell card returned at random by Ink Geyser)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 101
---

# 🐛 Plan 110: Lorcana: reveal windows follow card ids after the card leaves the revealed zone, so a moved card stays identifiable (Mirabel song put on deck, Hades inkwell card returned at random by Ink Geyser)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: windows keyed by card id (project-board.ts:336-358, :565), no cleanup on zone move in zone-operations.ts. Mirabel reveals X, Hypnotic Deduction puts X on top of deck inside the window: opponent sees X on deck. Hades failed reveal then Ink Geyser return-random: opponent learns which ink card went to hand.
- **Expected:** A reveal-to-all window ends for a card as soon as it leaves the zone it was revealed in (hand or inkwell), so the card is not identifiable in its new hidden zone even inside the window.
- **Repro steps:** Projected-board tests: Mirabel reveals song X, then X is put on top of the deck inside the window: opponent sees no definitionId on the deck card. Hades failed reveal then Ink Geyser return-random: opponent cannot tell which ink card went to hand.

## 🩺 Root Cause
- **Culprit:** Reveal windows keyed by card id (project-board.ts:336-358, :565); zone-operations.ts drops no window on a zone move.
- **Why:** Windows were designed for cards that stay put; expiry covers time, not movement.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 opponent sees no definitionId for a revealed card after it moves to deck / is drawn back / returned at random to hand; played cards stay visible; verifier CONFIRMED incl. Hades-shape inkwell reveal
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 3 new tests fail on old code, 11/11 pass on fix (verifier rerun on fivem)
- **Fails if:** reveals that should stay visible (card moved to a public zone, play, discard) disappear, private looks change, or existing reveal-window tests change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: old code: Mirabel song on deck Received "mirabel-test-song"; Ink Geyser returned ink Received "ink-geyser-revealed-ink"; draw-back inside window Received "mirabel-test-song"; verifier: 3 of 11 fail reverted (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix a4dd170b5 (stack 622b17aaf): revealedInZone bound on reveal-to-all from hand/face-down inkwell; revealWindowCoversCard in project-board + every view-filter path; setCardZone prunes the card from bound windows on leave (copy-on-write); cards 9 pass, engine 89 pass (zone-ops, view-filter, project-board, scry/hand-look/reveal-cost) (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 622b17aaf: check-types 3 pkgs 0; engine 1573 pass 1 fail, cards 11030 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED (high-risk view filter) (2026-12-19)
