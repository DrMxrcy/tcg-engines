---
id: 419
title: Lorcana: the bot banishes, damages and returns its own characters when an effect lets it choose any character
type: bug
version: 0.9.0
status: planned
created: 2026-12-31
---

# 🐛 Plan 419: Lorcana: the bot banishes, damages and returns its own characters when an effect lets it choose any character
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** Found while testing plan 251. With an action or a triggered ability that says 'chosen character', board-control and aggressive choose their own character for banish, damage, return to hand, exert and minus strength: the first legal target wins, and own characters are listed first. Best-deck-aware (tempo) does it for return to hand, exert and minus strength on actions. With Ambush! board-control exerts Chip - Ranger Leader and then deals the damage to Chip himself.
- **Expected:** harm goes to an opponent's card and help to one of the bot's own, and of those the card where it does the most. A harmful play that could only hit the bot's own cards stays in hand, and a harmful "you may" is declined then.
- **Repro steps:** let board-control play "banish chosen character" with one character in play on each side. It banishes its own.

## 🩺 Root Cause
- **Culprit:** `automation/strategy`: nothing in the board-control and aggressive ranking reads the targets, so the stable key decides, and own cards come first in it. In `deck-aware-strategy.ts`, `resolveCandidateEffect` knows only waiting prompts, so a played action had no help-or-harm score.
- **Why:** the two simple styles were written to rank families of moves. The new step `strategy/target-choice.ts` runs for all three styles, and only changes which target a move is aimed at, not the order of the moves. It reads "put into an inkwell" as harm and "can't be challenged" as help, which the shared classification has the other way round.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** an effect that takes one of the bot's own cards as its price is refused, or a prompt the game waits on is not answered

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
