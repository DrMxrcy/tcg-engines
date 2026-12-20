---
id: 113
title: CR 2.3.0: regression tests for the Hyperia City rulings no test covers
type: chore
version: 0.3.0
status: done
created: 2026-12-19
---

# Plan 113: CR 2.3.0: regression tests for the Hyperia City rulings no test covers
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** every Hyperia City release-note ruling (and the CR 2.3.0 changes it explains) has a card test on `ink/app` that asserts the ruling. Upstream already implemented set 014 and most of CR 2.3.0; the 2026-12-19 research found these rulings MATCH in the card definition but no test asserts them, or UNCLEAR:
  - 1 Ancestral Guitar: a chosen character that already has Singer still gets +2 cost to sing (`014/items/031`).
  - 2 Port Authority - Center Hub + Russell: two characters moving there at once trigger once (`014/locations/034`).
  - 3 Nick Wilde - Inquisitive Harbormaster: a 0-lore character given Adventurous must still quest (`014/characters/011`).
  - 4/14 Mr. Manchas - Service with a Smile (quest) and Belle - Exceptional Writer (exert): two triggers in one turn stack the reductions (`014/characters/013` has no test file; `090`).
  - 5 Nick Wilde - Toy Drive Officer counts himself the turn he is played (`014/characters/014`).
  - 6 Clawhauser - Safety Officer: a character played for free earlier this turn enables him (`014/characters/015`, `sourceZones: ["hand"]` may wrongly exclude free plays).
  - 7 Powerline - Megastar + Never Gonna Let You Cry: the song resolves before Powerline's trigger (`014/characters/017`, `014/actions/030` has no test file).
  - 9 Everyone Knows Juanita does not count itself toward 10 cards in discard (`014/actions/060`).
  - 10 Merlin's Wand + Winnie the Pooh & Piglet - Hunny Mages: any of the three names pays (`014/items/066`, `013/characters/062`).
  - 12 Rapunzel - Outgoing Artist cannot choose herself as "another" (`014/characters/055`).
  - 13 Yama - Notorious Criminal used twice gives 2 ink drops on one challenge (`014/characters/107`).
  - 22 Minnie Mouse - Urban Visionary: declining both mays resolves nothing and exerts no ink (`014/characters/155`).
  - Black Cauldron + Belle - Apprentice Inventor: banishing the Cauldron for What a Mess sends the whole stack, Belle included, to discard first, then Belle is played from discard (CR 4.3.2; `010/items/032`, `007/characters/159`).
  - Thomas O'Malley - Savvy Vagabond reveals active player first, then turn order (CR 6.7.6.1; handler loops seat order: `lorcana-engine/src/runtime-moves/resolution/action-effects/reveal-tops-highest-cost-to-hand-effect.ts`).
  - CR 8.1.2 Support example: the longer-duration grant of a non-stacking keyword survives the shorter one expiring.
- **Out of scope:** rulings already asserted by a test (15, 16, 18, 19, 20, 21, 24, 26 and the five Adventurous rewordings); Flippant Taunt multiplayer (25); new mechanics. A test that fails is a defect: route it with `roadmap.py bug --found-in 113`, do not fix it inside a test step.

## 🏗️ Architectural Blueprint
- **Files to create:** `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014/characters/013-mr-manchas-service-with-a-smile.test.ts`, `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014/actions/030-never-gonna-let-you-cry.test.ts`, one engine test for CR 8.1.2 if no card test fits.
- **Files to modify:** the existing `.test.ts` beside each card above.
- **Schema/interface changes:** none.
- **Downstream impact:** test-only unless a ruling fails.

## ✅ Acceptance
- **Passes when:** each ruling listed above has a named test that asserts the ruled outcome, citing the release note or CR rule number in its name or comment.
  > accepted: 2026-12-19 each listed ruling maps to a named test citing the release note / CR (verifier mapping table); 3 failing rulings fixed on routed branches f1-f3
- **Passes when:** focused `bun test` on every touched file is green on the test box, `check-types` is clean, and the card and engine suites show no new failure against the baseline.
  > accepted: 2026-12-19 focused tests green on every touched file; check-types clean; card + engine suites 0 new on clean branches (vs upstream 2/35 unique) and on ink/app 8d4f1903e
- **Fails if:** a test is weakened or skipped to pass, or a failing ruling is fixed inside this item instead of a routed bug.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests for rulings 1, 2, 3, 5, 12 (Ancestral Guitar, Port Authority, Nick Wilde x2, Rapunzel) -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014
  > evidence: test branch 25e1e32da (6de59de1c + C1 e33f3b06e + strengthening): Port Authority (034), Nick Wilde x2 (011, 014), Rapunzel (055, now asserts the trigger queued), all green upstream; Ancestral Guitar ruling 1 test stack-only (13ce1141a, needs the stack sing-cost fix) (2026-12-19)
- [x] Step 2: Tests for rulings 4/14, 6, 7 (Manchas + Belle stacking, Clawhauser free play, Powerline order) -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014
  > evidence: Manchas (013) + Belle Exceptional Writer (090) stacking, Clawhauser positive case (015), Powerline + Never Gonna Let You Cry order (017); green (2026-12-19)
- [x] Step 3: Tests for rulings 9, 10, 13, 22 (Juanita, Merlin's Wand + Hunny Mages, Yama twice, Minnie decline both) -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014
  > evidence: Juanita (060), Yama twice (107), Minnie decline both (155) green; Merlin's Wand + Hunny Mages test moved to fix branch f2 (2026-12-19)
- [x] Step 4: Black Cauldron + Belle stack-to-discard test (CR 4.3.2) -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/007/characters/159-belle-apprentice-inventor.test.ts
  > evidence: Black Cauldron + Belle stack to discard then Belle played (007/159) green (2026-12-19)
- [x] Step 5: Thomas O'Malley active-first reveal order (CR 6.7.6.1) and CR 8.1.2 duration test -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/014/characters/152-thomas-omalley-savvy-vagabond.test.ts, submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/effects
  > evidence: CR 8.1.2 non-stacking keyword-duration engine test (3 pass); Thomas O'Malley active-first test moved to fix branch f3 (2026-12-19)
- [x] Step 6: Full card and engine suites against the baseline -> target: test box
  > evidence: ink/app 327f52626 (CHORE-113 test + fix stack on ea0f368fc): check-types 3 pkgs 0; engine 1616 pass 1 fail, cards 11097 pass 7 fail, 0 new vs baseline; repro 0 regression; fuzz 1200/1200 winners. Clean branches: each 0 new vs upstream (2 engine / 35 card unique) (2026-12-19)
- [x] Step 7: Fix: Lorcana: a free play-card effect bypasses Clawhauser - Friendly Face's Everyone's Buddy play condition (hand and discard) -> target: TBD
  > evidence: fix/lorcana-clawhauser-free-play-condition b441a9ea5: shared findUnmetSelfPlayCondition (play-card validation, play-card effect, picker); 14 pass 3 fail -> 17 pass; verifier PARTIAL: scry/reveal play destination still skips the condition (routed as follow-up bug) (2026-12-19)
- [x] Step 8: Fix: Lorcana: Merlin's Wand reveal cost does not count Hunny Mages as named Winnie the Pooh or Piglet -> target: TBD
  > evidence: fix/lorcana-merlins-wand-named-hunny-mages a56ccd284: reveal-cost name groups via getCardNameVariants, that-name from the revealed card with fewest names; 15 pass 4 fail -> 19 pass; verifier CONFIRMED (2026-12-19)
- [x] Step 9: Fix: Lorcana: Thomas O'Malley - Savvy Vagabond Lucky Break resolves players in seat order, not active player first (CR 6.7.6.1) -> target: TBD
  > evidence: fix/lorcana-thomas-omalley-active-first 0bcc9dcaf: resolvePlayersActiveFirst (byte-identical to stack BUG-95 helper); 9 pass 1 fail -> 10 pass; verifier CONFIRMED (2026-12-19)
- [x] Step 10: Fix: Lorcana: scry and reveal-top "play" destinations skip self-play conditions (Clawhauser - Friendly Face from Mufasa - Betrayed Leader) -> target: TBD
  > evidence: fix/lorcana-scry-play-self-play-condition 0adb6e023 (on b441a9ea5): passesScryFilter rejects play picks whose self-play condition is unmet (deck owner), planner skips them; Clawhauser + Mufasa 18 pass 2 fail -> 20 pass; Sonnet verifier CONFIRMED; stack d87382cde in ink/app 8d4f1903e: check-types 3 pkgs 0; engine 1645 pass 1 fail, cards 11402 pass 7 fail, 0 new vs baseline; repro 0 regression, 0 issues; fuzz 1200/1200 winners (2026-12-19)

## 📚 Sources
- Sources: CR 2.3.0, effective 2026-10-16 (https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf, text in .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt); Hyperia City Set Release Notes, 2026-10-19 (https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/). Research of 2026-12-19 read ink/app at 5b8b5bed3 (read-only scouts, no suites run).

## 🐞 Found during build

- Step 7: Lorcana: a free play-card effect bypasses Clawhauser - Friendly Face's Everyone's Buddy play condition (hand and discard) (2026-12-19) — observed: CHORE-113 ruling test (CR 2.3.0 / Hyperia City release notes): mock play-card free from hand or discard targeting Clawhauser with no other character played this turn puts it in play (Expected hand/discard, Received play). The play-card effect path skips self-play-condition. Failing test: test/lorcana-cr230-hyperia-rulings a82944ae4 (014/characters/015).
- Step 8: Lorcana: Merlin's Wand reveal cost does not count Hunny Mages as named Winnie the Pooh or Piglet (2026-12-19) — observed: CHORE-113 ruling test: revealing Hunny Mages with Piglet - Hunny Mage Apprentice or Winnie the Pooh - Hunny Archmage fails with "Not enough eligible hand cards to pay the reveal cost" (ABILITY_COST_UNPAYABLE). Failing test: a82944ae4 (014/items/066).
- Step 9: Lorcana: Thomas O'Malley - Savvy Vagabond Lucky Break resolves players in seat order, not active player first (CR 6.7.6.1) (2026-12-19) — observed: CHORE-113 ruling test: player two quests, tied top cards; revealedCardToHand log order is [player_one, player_two], expected [player_two, player_one]. reveal-tops-highest-cost-to-hand-effect.ts loops state.playerIds. Failing test: a82944ae4 (014/characters/152).
- Step 10: Lorcana: scry and reveal-top "play" destinations skip self-play conditions (Clawhauser - Friendly Face from Mufasa - Betrayed Leader) (2026-12-19) — observed: CHORE-113 verifier probe on stack cfc837b8d: Clawhauser on top of the deck, Mufasa - Betrayed Leader banished with no other character played this turn; resolveNextPending({destinations:[{zone:"play", cards:[clawhauser]}]}) succeeds and Clawhauser enters play. scry-effect.ts ~566-570 checks only cant-play restrictions before moveCard to play; executeScryActionCardPlay (play-card-effect.ts:1376, composed-effect-resolver.ts:2945) has no check. Same paths: Robin Hood - Sharpshooter, Chief Bogo, Mulan - Reflecting, The Queen - Diviner, Oswald. Fix should reuse findUnmetSelfPlayCondition from fix/lorcana-clawhauser-free-play-condition.
