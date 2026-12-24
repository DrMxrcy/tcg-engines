---
id: 284
title: Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 284: Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. HIGH for clients that read G. While you look at an opponent's top card, their own view holds its id in pendingEffects.selectionContext.revealedCardIds (CR 7.2.2). turnMetadata.cardsPutIntoInkwellThisTurn and cardsUnderThisTurn name facedown cards, so with undo you learn your top card (CR 7.5.4, 8.4.2). Check again on top of plans 260 and 261. The owner also sees their own inkwell: isCardVisibleToRole allows every owned zone except the deck since 261.
- **Expected:** A player is not sent the id of a card facedown in their inkwell or under their character, or of a deck card an opponent looks at. Conditions that count such cards still work.
- **Repro steps:** Play One Jump Ahead, or Boost a character, and read G.turnMetadata in your own filtered view; or let an opponent play The Fates - Only One Eye and read your pendingEffects.

## 🩺 Root Cause
- **Culprit:** card-visibility.ts isCardVisibleToRole let owners see every card in their own inkwell.
- **Why:** Ownership was treated as permission to look; CR 7.5.4 and 8.4.2 say it is not.

## ✅ Acceptance
- **Passes when:** none of the three cases sends the id, and counted cards stay as nameless slots with an owner
  > accepted: 2026-12-24 784810520: the ids are absent from every viewer's filtered view, and counted cards stay as owned slots
- **Passes when:** facedown-ink-visibility.test.ts fails on the old code and passes on the fix (The Fates case is a guard: plan 261 already fixed it)
  > accepted: 2026-12-24 facedown-ink-visibility.test.ts: the One Jump Ahead and Boost tests fail on the old code; The Fates test is a guard (plan 261 fixed that part)
- **Fails if:** "if you've put a card under this character this turn" or "cards you've put into your inkwell" stops counting in a filtered view

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: facedown-ink-visibility.test.ts, 2 first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 784810520 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Implemented, spec-checked and quality-checked by the same session (self-review) for 263 and 283 to 287; 259 to 262 had an independent verifier. The whole 0.8.4 engine diff gets an independent review before release.
