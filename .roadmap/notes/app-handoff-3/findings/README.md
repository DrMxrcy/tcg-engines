# Handoff 3 findings (ink/app 655d331b8 + test commit 48ce9fff0). Failing tests, NOT committed.

## F1. Metamorphosis shifts Anna - Soothing Sister when her Shift condition is false
Test: 031-metamorphosis-anna-soothing-sister-no-shift.finding.test.ts (place in lorcana-cards/src/cards/012/actions/)
Setup: Anna - Soothing Sister in discard, Anna - Little Sister in play, no card has left a discard this turn; play Metamorphosis targeting [Anna Soothing Sister, Anna Little Sister].
Expected: Anna stays in discard. Anna's Shift exists only "If a card left a player's discard this turn" (card text; CR 8.10.1 Shift needs the keyword). Metamorphosis: "Shift a character from your discard". No Shift -> no legal choice (CR 1.7.7).
Observed: Anna moves to play (Expected "discard", Received "play").
Note: from hand the condition IS enforced (existing 050-anna-soothing-sister.test.ts "should NOT allow Shift 0..."). Metamorphosis filter is has-keyword Shift (012/actions/031-metamorphosis.ts), which apparently reads the keyword ability without its condition. The app report (Anna can't be targeted after a card left discard) is NOT reproduced: committed test shows the positive case works.

## F2. Toulouse - Rough and Tumble restricts only one opponent in a 3-player game
Test: 182-toulouse-rough-and-tumble-three-player.finding.test.ts (place in lorcana-cards/src/cards/014/characters/)
Expected: "opponents can't play actions until the start of your next turn" -> player_two AND player_three blocked until player_one's next Ready step (CR 3.2.1.3).
Observed: player_three plays an action on its turn (command succeeds). State after the trigger: G.temporaryPlayerRestrictions.restrictionsByPlayer has only player_two["cant-play-actions"]; no entry for player_three. Target "OPPONENTS" resolves to a single opponent.
2-player expiry (the app's report) is correct: committed 182-toulouse-rough-and-tumble-expiry.test.ts passes.

## Data checks (LorcanaJSON current en allCards.json, fetched 2026-12-19)
- Gazelle - Pop Star (5-11), Ballad Singer (10-25), Pop Diva (14-4): stats, inkable, text match engine. Ballad Singer carries CROWD FAVORITE (song from discard to top of deck) = the card the report meant; tested already in 025-gazelle-ballad-singer.test.ts.
- Gazelle - Angel with Horns (6-88): effect matches; ability NAME differs: LorcanaJSON "YOU CAN REALLY MOVE", engine "YOU ARE A REALLY HOT DANCER" (006/characters/088-gazelle-angel-with-horns.ts, text title split "YOU ARE" / "A REALLY HOT DANCER ..."). Cosmetic.
- The Leviathan (12-125, 12-233): printed "total ¤ 10 or less" (strength). Engine uses totalStrengthBudget: 10 (correct) and text[] says {S}; but abilities[0].text says "total cost 10 or less" (012/characters/125-the-leviathan-guardian-of-atlantis.ts). Cosmetic text mismatch, behaviour correct (committed single-target test).
- Shere Khan - Khan Industries CEO: exists in LorcanaJSON (14-195, 4/4/2/1, uninkable) and in the engine (014/characters/195-shere-khan-khan-industries-ceo.ts). Not missing.
