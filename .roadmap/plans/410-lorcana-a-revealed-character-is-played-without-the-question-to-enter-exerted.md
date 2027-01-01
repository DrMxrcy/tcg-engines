---
id: 410
title: Lorcana: a revealed character is played without the question to enter exerted
type: bug
version: 0.8.12
status: planned
created: 2026-12-31
---

# 🐛 Plan 410: Lorcana: a revealed character is played without the question to enter exerted
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: Kristoff's Lute or Dash Parr reveals a character with Bodyguard or Merida - Wisp Conjurer. The engine accepts enterPlayExerted, but the prompt does not say that the choice exists, so a screen does not ask. The same in v0.8.10.
- **Expected:** The prompt tells the screen that the revealed character may enter play exerted, so the player is asked.
- **Repro steps:** Kristoff's Lute or Dash Parr - Super Fast reveals a character with Bodyguard, or Merida - Wisp Conjurer; choose to play it.

## 🩺 Root Cause
- **Culprit:** `buildRevealedPlaySelectionContext` in `selection-context.ts`.
- **Why:** Paying ink asked for nothing, and the question whom to shift onto did not list the revealed card in `playCardEntryModeCandidateIds`. Now paying ink asks for the revealed card itself, like a play from hand, unless `enterPlayExerted` came with the answer. For Shift and other costs the question names the card.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a player or the bot gets stuck, or other revealed cards get an extra question.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
