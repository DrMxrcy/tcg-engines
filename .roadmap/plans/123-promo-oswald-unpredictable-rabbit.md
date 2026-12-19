---
id: 123
title: Promo: Oswald - Unpredictable Rabbit
type: feature
version: 0.3.0
status: done
created: 2026-12-19
---

# Plan 123: Promo: Oswald - Unpredictable Rabbit
> Type: feature · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** an engine definition, i18n file and test for Oswald - Unpredictable Rabbit, D23 Collection #0 (D23 2027 Gold Membership card, release January 2027, revealed at D23 on 2026-11-16). Card data as supplied by the owner on 2026-12-19: Character, Emerald, cost 1, not inkable, 1 strength, 3 willpower, 1 lore, Storyborn • Hero, Promo. Text: "SUDDEN DETOUR Once during your turn, you may choose and discard an action card with cost 5 or more. If you do, draw a card and gain 1 lore." Flavor: "He's got somewhere to go and nowhere to be."
- **Out of scope:** art, the other D23 2027 cards, app-side promo mapping (hand the app the new printing id).

## 🏗️ Architectural Blueprint
- **Files to create:** `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/<set>/characters/d23-000-oswald-unpredictable-rabbit.ts`, `.i18n.ts`, `.test.ts`. It has no base card, so step 1 picks the folder and printing id the way the D23 files do (`001/characters/d23-001-...` sits under its base set) and how the generator and the catalog index pick them up.
- **Files to modify:** the set's characters index, and any promo catalog or count test that lists D23 printings.
- **Schema/interface changes:** none expected. SUDDEN DETOUR is an activated-style "once during your turn, you may" ability with an optional discard cost; Angel - Experiment 624 (`011/characters/191`) has a similar "choose and discard" shape to copy.
- **Downstream impact:** a new card the app can map.

## ✅ Acceptance
- **Passes when:** the card can be played for 1 ink and cannot be inked; SUDDEN DETOUR can be used once during your turn only; discarding an action with cost 5 or more draws 1 and gains 1 lore; it offers no action with cost 4 or less, no non-action, and nothing at all with no eligible action in hand; it cannot be used during the opponent's turn.
  > accepted: 2026-12-19 15/15 pass incl. all listed behaviours; verifier CONFIRMED
- **Passes when:** the card's text matches Lorcast or LorcanaJSON once either lists it (neither does on 2026-12-19); until then the source is the owner-supplied listing above, recorded as a ruling.
  > accepted: 2026-12-19 source = owner listing, recorded as ruling (no external listing yet)
- **Passes when:** focused test and `check-types` are green on the test box, and the card suite shows no new failure against the baseline.
  > accepted: 2026-12-19 clean 7c18974ed: focused 15 pass, check-types 3 pkgs 0, cards suite failure set identical to base (verifier rerun)
- **Fails if:** an existing D23 printing or promo count test changes meaning, or the definition departs from the printed text.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Pick folder, printing id and index wiring by reading how the D23 promos and the generator place cards; record the card data source as a ruling -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: promo folder (shared with Hades), printing promo-d23-000, short id oWr (unique, case-insensitive), aux kv + printing metadata + identity registry like Hades; data source ruling recorded (2026-12-19)
- [x] Step 2: Test first (play, ink, once-per-turn, cost 5+ action filter, draw and lore, opponent's turn) -> target: d23-000-oswald-unpredictable-rabbit.test.ts
  > evidence: d23-000 test (15 tests: play 1 ink, not inkable, once per turn, cost 5+ action filter in moves/automation, draw 1 + 1 lore, rejects cost 4 / non-action, nothing offered without eligible action, not on opponent turn, illegal every format); engine reverted: 3 fail (2026-12-19)
- [x] Step 3: Definition and i18n; focused test, check-types, card suite against the baseline -> target: d23-000-oswald-unpredictable-rabbit.ts
  > evidence: ink/app stack 663d7c719 (on 773a9fbf8, Hades+Oswald in one promo folder): promo tests 211 pass, check-types 3 pkgs 0; combined gate 875ef2825: engine 1607 pass 1 fail, cards 11053 pass 7 fail, 0 new; repro 0 regression; fuzz 1200/1200 winners (2026-12-19)

## ⚖️ Rulings

- **Ruling (2026-12-19, owner):** Card data source for Oswald - Unpredictable Rabbit (D23 0): the owner-supplied listing in this plan (neither Lorcast nor LorcanaJSON lists the card on 2026-12-19). Filed in lorcana-cards/src/cards/promo (same folder as Hades after CHORE-127), short id oWr, printing promo-d23-000, set promo, setRotationState None (illegal in every format).
- **Ruling (2026-12-19, engine-coder):** Correction to the previous entry: only the card text and data come from the owner-supplied listing; the folder (promo), short id oWr, printing id promo-d23-000 and the illegal-in-every-format choice were made by the engine coder (following the Hades promo convention), not ruled by the owner.
