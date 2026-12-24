---
id: 334
title: Lorcana: a waiting deck search shows cards before you accept it, can be undone after you saw them, and an animation names a facedown card
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 261
bugsFound: 339
---

# 🐛 Plan 334: Lorcana: a waiting deck search shows cards before you accept it, can be undone after you saw them, and an animation names a facedown card
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the second v0.8.4 release review. The bag entry of Alma Madrigal - Family Matriarch lists the matching deck cards in deck order before the player accepts, and declining does not shuffle. The Islands I Pulled from the Sea can be undone after its candidates were shown. The animation of Visiting Christmas Past sends every viewer the id of the facedown card it targets.
- **Expected:** Nobody looks at a deck before they agree to search it (CR 7.2.2). Once the cards were seen there is no undo (CR 1.7.6.2), but the player may find nothing (CR 7.1.4), and the deck is shuffled either way. An animation names no card a viewer can not identify.
- **Repro steps:** Play Alma Madrigal - Family Matriarch with Madrigals in the deck and read the waiting trigger. Play The Islands I Pulled from the Sea and undo. Play Visiting Christmas Past on a facedown card and read the animation of another player.

## 🩺 Root Cause
- **Culprit:** `selection-context.ts` turned "you may search" into a card picker in the bag; no undo barrier was set for a prompt with deck cards; `lorcanaPacketAnimations.ts` copied every target; `search-deck-effect.ts` returned before the shuffle when nothing was found.
- **Why:** The prompt was built for one click, before the difference between agreeing to search and choosing a card mattered.

## ✅ Acceptance
- **Passes when:** the waiting trigger asks yes or no and names no deck card; after the yes the picker opens, undo is off, choosing nothing is allowed and shuffles; the animation leaves out the facedown card
  > accepted: 2026-12-24 Probes on all ten deck-search cards by the reviewer: yes/no first, no deck id before it, no undo after, choosing nothing ends the prompt and shuffles; animation test passes
- **Passes when:** the tests in `own-deck-visibility.test.ts`, the simulator test the-958 and the animation test fail on the old code and pass on the fix
  > accepted: 2026-12-24 with the source of 4af072e49 these fail, on b7061a092 they pass: own-deck-visibility.test.ts (3), the-958, animation of a facedown target, Antonio Madrigal, BUG-71 board test; "the bot takes a card" and "asks for the card in a later step too" fail on b7061a092 and pass on 24716f4c5
- **Fails if:** a search can not be accepted or finished by the interaction view, the simulator, the bot or the app's answers

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: with the source of 4af072e49 these fail, on b7061a092 they pass: own-deck-visibility.test.ts, the-958, facedown-ink-visibility.test.ts (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: 7ab7cdfe4, 7fc8a16a5, 063e7c8ef, b7061a092, 24716f4c5 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1920 pass 0 fail, cards 12250 pass 0 fail, adapter 54 pass 0 fail, types/lint/format clean on 24716f4c5 (fivem) (2026-12-24)
