---
id: 419
title: Lorcana: the bot banishes, damages and returns its own characters when an effect lets it choose any character
type: bug
version: 0.9.0
status: done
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
  > accepted: 2027-01-01 "Banish chosen character" with one character on each side banishes the opposing one, for all three styles (target-choice.test.ts); Walk the Plank! and Twin Fire too (bot-own-cards.test.ts)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2027-01-01 target-choice.test.ts: 34 of 39 fail on the old code; bot-own-cards.test.ts: 9 of its 15 style tests fail on the code before af0d73ad2. All pass on the fix
- **Fails if:** an effect that takes one of the bot's own cards as its price is refused, or a prompt the game waits on is not answered

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Reproduction tests written first and seen to fail (2027-01-01)
- [x] Step 2: Apply the fix
  > evidence: strategy/target-choice.ts. Tests cover an own card as the price of an effect; the independent verifier confirmed that prompts are never removed and that no turn can stall (2027-01-01)
  > evidence: strategy/target-choice.ts; an own card as the price of an effect is still paid, prompts are never removed (independent verifier: confirmed) (2027-01-01)
- [x] Step 3: Verify suite is green
  > evidence: Gate on af0d73ad2: engine suite 2258 pass, 0 fail, 1 skip; card suite 12554 pass, 0 fail; check-types of the three packages exit 0; 240 random games with real cards without a fault; fuzz 240 games with 2 seats, 96 with 3 and 96 with 4, every game with a winner. Spec and quality pass: self-review; one independent verifier (sonnet) read the whole range and its findings are fixed. (2027-01-01)

## 📊 Result (2027-01-01)
Commits 5060105c2 and af0d73ad2. New bot against the one before it, 1,680 games per style: board-control 0.554 (0.0073), aggressive 0.543 (0.0062), best-deck-aware 0.514 (0.0063).

The second commit closes two gaps the independent review found with real cards: an ability given for the turn (Walk the Plank!) was still aimed at the bot's own character, and a card with harm in two parts (Twin Fire) was still played on the bot's own side. They are rare: with these fixes and those of plans 404 and 406 in, the bot wins 0.501 (0.001) against the bot without them.
