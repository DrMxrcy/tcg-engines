---
id: 96
title: Lorcana: reveal-hand, composed reveal and reveal-inkwell windows never expire, so a revealed card later moved into a deck stays visible
type: bug
version: 0.1.2
status: planned
created: 2026-12-18
foundIn: 94
---

# 🐛 Plan 96: Lorcana: reveal-hand, composed reveal and reveal-inkwell windows never expire, so a revealed card later moved into a deck stays visible
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-94: reveal-hand-effect.ts:44 ('all', no expiry; pass-turn clears only cards still in hand), composed-effect-resolver.ts:3301 reveal effect ('all', no expiry unless previous-target) and reveal-inkwell-effect.ts:48 (owner-only, no expiry) keep permanent windows; if the card is then moved into a deck, project-board shows it as deckTop/deckBottom. Also: search-deck has no committed stack test for the expiry, and the hand-bound hide-at-window-end behaviour has no test.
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
