---
id: 220
title: Lorcana multiplayer: a challenging player who picked "discard a card" for Flynn Rider and leaves before choosing the card leaves Flynn's player with no lore
type: bug
version: 0.8.1
status: done
created: 2026-12-22
foundIn: 218
---

# 🐛 Plan 220: Lorcana multiplayer: a challenging player who picked "discard a card" for Flynn Rider and leaves before choosing the card leaves Flynn's player with no lore
> Type: bug · Target: v0.8.1

## 🔍 Symptom & Reproduction
- **Observed:** 3-4 players. The open prompt is then a discard choice, not the "unless" choice, so it is skipped and the 2 lore are not given. Leaving one step earlier gives 2 lore. Traced by the Fable review of plan 218; reproduced 2026-12-22 (0 lore instead of 2).
- **Expected:** The card was not discarded, so Flynn's player gains 2 lore, as when the challenging player leaves one step earlier.
- **Repro steps:** Three players: player 1 challenges Flynn Rider, picks "discard a card", then concedes before choosing the card.

## 🩺 Root Cause
- **Culprit:** `skipPendingStep` in `leave-game.ts`.
- **Why:** Once an option was picked, the pending discard no longer knew which choice it came from, so leaving dropped it. It now keeps that choice (`pickedFrom`) until the option is started, and the choice is decided without the player who left.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 Flynn Rider three-player test: 0 lore instead of 2 on the old code, passes on ink/app 5b6497aa5 (fivem)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 Flynn Rider three-player test: 0 lore instead of 2 on the old code, passes on ink/app 5b6497aa5 (fivem)
- **Fails if:** Flynn's player gains lore although the card was discarded.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Flynn Rider three-player test: 0 lore instead of 2 on the old code, passes on ink/app 5b6497aa5 (fivem) (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 5b6497aa5; independent verifier (Sonnet) read it and the two log commits of plan 217: verdict ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app 5b6497aa5 (fivem): engine 1877 pass/1 known fail, cards 12004 pass/7 known fail, adapter 52 pass, types and lint clean; 200 of 200 two-player bot games identical to the reference, 500 of 500 games with 3-4 players won without issues (2026-12-22)
