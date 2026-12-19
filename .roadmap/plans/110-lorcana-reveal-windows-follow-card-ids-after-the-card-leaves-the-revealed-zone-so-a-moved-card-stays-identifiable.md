---
id: 110
title: Lorcana: reveal windows follow card ids after the card leaves the revealed zone, so a moved card stays identifiable (Mirabel song put on deck, Hades inkwell card returned at random by Ink Geyser)
type: bug
version: 0.3.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** reveals that should stay visible (card moved to a public zone, play, discard) disappear, private looks change, or existing reveal-window tests change.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
