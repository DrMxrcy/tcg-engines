---
id: 30
title: New promo-only cards: Hades - Dark Usurper (C3 28a/28b/29) and Oswald - Unpredictable Rabbit (D23 0) have no engine definition
type: feature
version: 0.2.0
status: done
created: 2026-12-03
bugsFound: 103, 111
---

# Plan 30: New promo-only cards: Hades - Dark Usurper (C3 28a/28b/29) and Oswald - Unpredictable Rabbit (D23 0) have no engine definition
> Type: feature · Target: v0.2.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Add an engine definition for **Hades - Dark Usurper** (Challenge Series 3 promo C3 28a / 28b / 29; three printings of one card, artists Marcin Karolewski, Alberto Besi, Cristian Romero). Card data (two independent listings agree, 2026-12-18): Character, Sapphire, cost 8, Strength 10, Willpower 10, Lore 2, classifications Dreamborn, Villain, Deity, King. Ability: **[Above the Rules] Whenever this character quests, you may reveal your inkwell. If you reveal 5 or more Titan character cards with different names, you win the game. Otherwise, exert all cards in your inkwell.** Legality per cardsrealm: Casual only (not Core or Infinity Constructed).
- **Out of scope:** Oswald - Unpredictable Rabbit (D23 #0): a D23 2027 Gold Membership card distributed 2027-01-01 whose text is not published anywhere yet (dlpromos, lorcast, cardsrealm checked 2026-12-18); parked as an idea until its text is public. Format legality flags beyond what the engine already models.
- **Open data point:** inkable is not stated by any text source; confirm from the card image (ink border) before writing the definition, else stop and ask the owner.

## 🏗️ Architectural Blueprint
- **Files to create:** `lorcana-cards/src/cards/<promo set dir>/characters/<number>-hades-dark-usurper.ts` (+ `.test.ts`), following how existing C3 / Challenge promos are laid out (find the c3 folder or the FEAT-25 promo convention); printing aliases for 28a/28b/29 as FEAT-25 did for multi-printing promos.
- **Files to modify:** `lorcana-types` effect union: a new `win-game` effect (the engine has none today) and whatever condition/count is needed for "reveal your inkwell, count Titan characters with different names"; the engine resolver for the new effect (ends the game with the controller as winner through the engine's existing win path, the one used for lore goal); card registry/index files the set uses.
- **Schema/interface changes:** new effect type in the public `lorcana-types` union (additive). Record it in the handoff note.
- **Downstream impact:** app card catalogue (new definition id), app UI for a game won by an effect (verify the engine's existing game-over state carries a reason the app already renders).

## ✅ Acceptance
- **Passes when:** a game where the controller quests with Hades and has 5+ differently named Titan characters in the inkwell, and chooses to reveal, ends with that player as winner through the engine's normal game-over state.
  > accepted: 2026-12-18 Hades card test: 5 distinct Titans + reveal -> game ends, winner = controller via events.endGame (same path as concede/deck-out); runtime win-game test
- **Passes when:** with fewer than 5 differently named Titan characters (including 5 copies of one Titan name), revealing exerts every card in the controller's inkwell and the game continues; declining the "may" does neither.
  > accepted: 2026-12-18 4 Titans and 5x Pyros: inkwell exerted, game continues; declining: no exert, no reveal (card tests)
- **Passes when:** the Hades card test file passes, the definition's stats match the card data above, and the three printings resolve to the one definition.
  > accepted: 2026-12-18 015 Hades test file 10/10; stats match the ruling; 28a/28b/29 map to hDu and resolve as current identities
- **Fails if:** any existing win path (20 lore, deck-out, concede, match-rule lore goal) changes, the new effect leaks into other cards, or the engine/card suites or the fuzz regress against the stack baseline.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Confirm inkable from the card image and record the card data as a ruling -> target: ruling
  > evidence: inkable read from the cost frame of all three printing images (scratchpad hades/c2.png crop); card data recorded as a ruling (2026-12-18)
- [x] Step 2: Add the win-game effect (types + resolver) and the reveal-inkwell Titan count with engine tests -> target: engine files
  > evidence: 35714d261 + e870086e1 + 058d8b1b1 + 5b90cc954: win-game and exert-inkwell effects, public inkwell reveal with expiry, countDistinctNames, live-status guard, bot policy; engine focused 114/0 on stack (2026-12-18)
- [x] Step 3: Add the Hades definition, printings and card tests -> target: card files
  > evidence: ac39a76a0 + cb787eb98: Hades definition (015), 3 printings, identity registry, rotation/sort data, card tests 10/10; illegal in all 6 formats (2026-12-18)
- [x] Step 4: Full suites, check-types, fuzz on the stack; cherry-pick onto ink/app and update the handoff note -> target: suite run
  > evidence: branch feat/lorcana-hades-dark-usurper cb787eb98 (6 commits from 6de59de1c): engine 1392/2, cards 10547/36, 0 new vs upstream; tsc 3/3; fmt+lint clean. Stack ink/app 5ce1b4726: engine 1546/1, cards 11022/7, 0 new vs ff2197441; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier round 1 PARTIAL (6 findings) -> fixed; round 2 confirmed 5/6, 6th (hand-edit note) recorded in ruling + handoff note. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** Hades - Dark Usurper card data: Character, Sapphire, cost 8, inkable (ink-swirl cost frame on all three printings: cardsrealm 28b, dlpromos 28a and 29 images), Strength 10, Willpower 10, Lore 2, Dreamborn · Villain · King · Deity; ABOVE THE RULES — Whenever this character quests, you may reveal your inkwell. If you reveal 5 or more Titan character cards with different names, you win the game. Otherwise, exert all cards in your inkwell. Printings C3 28a (Karolewski, /250), 28b (Besi, /36), 29 (Romero, /8).
- **Ruling (2026-12-18, engine-coder):** Hades lives in folder 015 / set15 (promo-only, no base set): set15 is in no format and setRotationState is None, so the card is Casual only as printed. Its aux kv, printing-metadata and identity-registry entries are hand-edited (no generator input carries Hades; FEAT-25 promos came from upstream syncs), so a regenerate or an upstream sync drops them and an official Set 15 must move the card. Bot reveals only when it wins (5+ distinct Titan names).
