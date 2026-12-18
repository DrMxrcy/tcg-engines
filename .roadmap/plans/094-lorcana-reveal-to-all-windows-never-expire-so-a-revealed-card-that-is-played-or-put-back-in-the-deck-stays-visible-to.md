---
id: 94
title: Lorcana: reveal-to-all windows never expire, so a revealed card that is played or put back in the deck stays visible to the opponent (search-deck, reveal-top-card, reveal-and-route, reveal-until-match)
type: bug
version: 0.1.2
status: planned
created: 2026-12-18
foundIn: 69
---

# 🐛 Plan 94: Lorcana: reveal-to-all windows never expire, so a revealed card that is played or put back in the deck stays visible to the opponent (search-deck, reveal-top-card, reveal-and-route, reveal-until-match)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-69: zones.reveal(..., 'all') without stateID never expires (expireReveals keeps undefined expiry); only pass-turn clears windows on cards in the previous player's hand/inkwell. A revealed card played or shuffled/placed in the deck keeps an all-visible window; project-board.ts shows deck top/bottom to anyone the window covers. scry-effect.ts uses a stateID expiry. Pre-existing for reveal-top-card, reveal-and-route, reveal-until-match; now also search-deck.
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
- [ ] Step 3: Verify suite is green
