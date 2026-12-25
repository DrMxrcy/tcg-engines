# Full pin handoff for the app: 5b6497aa5 (v0.8.1) -> aedd75d77 (engine v0.8.10, released)

Date: 2026-12-25. From the engine roadmap to illumineer.ink. No app file was changed.

The app is on engine v0.8.1 and skips nine versions. **This note is enough on its own.** It replaces the full notes for v0.8.8 and v0.8.9 (`d908535f0`). Where older notes differ, this one is right.

| | |
|---|---|
| New pin | `aedd75d774b7d30ee3c57c6d4d92739b5e94a831` |
| Old pin | `5b6497aa5b018e8fe61feca0d9fdded7e86b7c94` |
| Repository, branch | DrMxrcy/tcg-engines, `ink/app`: a fast-forward of 213 commits |
| Dependencies | none added or removed, no lockfile change |
| New cards | none; 84 existing cards changed (list at the end) |

## 1. Do this with the pin move

Follow "Moving the pin" in the app's `RULES.md`. These points are special to this move:

1. **Games in play end** with no result, as with every pin move. Choose the deploy time for that.
2. **`card-loader-promos.test.ts:72-90` fails until it changes.** It expects the two printings of Winnie the Pooh - Hunny Wizard to differ. They now agree, so the name resolves. The comment in `card-loader.ts:226-235` is out of date too.
3. **The three overlay corrections stay** (Touch the Sky, Hyperia City Express, Magic Carpet - Flying Rug). The engine's text of these cards did not change, so the corrections still apply, but the engine code that moves characters did. Check them again on the new pin and update their `pin` field.
4. **Hidden cards, `hidden-info.ts:105-109` and `board-masks.ts:145-146`:** both treat a facedown card under your own card as yours to see. It is not (CR 8.4.2).
5. **The app's own bot and "found nothing":** `decision-answers.ts:341-346` lists the empty answer first when `minSelections` is 0. Deck searches now use 0, so check that the bot does not search and take nothing.
6. **Who answers a trigger:** `decision-answers.ts:298` goes by `chooserId`. The player who resolves next is now `bagResolverId` on the board, and the engine refuses the others until it is their turn.
7. **Ink the player never saw** is offered as `hidden:inkwell:<player>:<index>`. Check that the picker shows it as a facedown card and sends the same id back.
8. **Baseline:** the engine and card suites now have **zero** known failures. The old list of 8 (the seat admission test and 7 x `generate-legacy-card-map`) is gone, so take a new baseline.
9. **Moves a player typed:** the app calls `dispatch` without `{ sentByPlayer: true }`. That is fine while every answer is built from the options the server listed. If any route passes on a player's own arguments, add the option there: only then does the engine hide what a guess at facedown ink or at the cards on a deck would tell. **Keep `withoutPrefilledHiddenTargets`** in `pending-decisions.ts` as a second guard.
10. **"#960 step 3" in `decision-view.ts`** (one card shown for every mode of a choose-one) is no longer needed: each planned mode now carries only its own cards. It does no harm if it stays.

11. **Prompts the planner used to list nothing for** now have answers, so `minimalAnswers` in `decision-answers.ts` steps in less often. Its order (least harmful first) then no longer applies to those prompts, also when a player's time runs out. For a discard of more than 8 cards the planner lists up to 70 ways, not every one: those that keep the most expensive cards. `minimalAnswers` gave up to 32, also cheapest first.

Points 3 to 7, 9, 10 and 11 come from reading the app's code, not from running it on the new pin.

## 2. What behaves differently

### Undo

- One undo takes back a move **and** its automatic triggers. It used to take two. `undone-moves.ts` still matches the right row, because the undo names the state of the move itself; its comment and any test that undoes twice are out of date.
- There is no undo after a random pick or shuffle, after a hidden card was shown or moved to where the player can see it, after a mulligan decision, after a player left, or after the end of the game. The undo barrier has two new reasons, `random` and `leave-hidden-zone`.
- The player after a skipped turn can undo to the start of their turn.

### Prompts and answers

- **Deck searches:** a waiting "you may search your deck" is a plain yes or no (`kind: "optional-selection"`) and names no card. After the yes the picker comes with `minSelections: 0`, also for a single match, which used to be taken by itself. `targets: []` means "found nothing" and shuffles the deck. The yes and the card may still go together.
- **Looks at cards** inside a "you may", a sequence or a choice: send the yes or the mode first, then the `destinations` once the cards are shown. Both in one step is refused.
- **Mulan - Reflecting and Fairy Godmother - Magical Benefactor** ask before they reveal. For Fairy Godmother the question goes to the player of the banished character.
- **Choose one:** a mode that can't be done has `legal: false`, and sending it gives `ILLEGAL_CHOICE_OPTION`. For activated abilities, targets without `choiceIndex` give `CHOICE_INDEX_REQUIRED`. A mode sent ahead that turns out to be illegal gives a new prompt.
- **Cards nobody asked for are refused** with `INVALID_ACTION_TARGET`. An answer may only name the cards or players its prompt, or the chosen mode, asks for. This holds for actions, activated abilities, triggers and waiting effects. Targets sent while playing a character, item or location are ignored, not refused, and a test now holds that in place.
- **A guess at the cards on a deck:** with `{ sentByPlayer: true }` or over an engine connection, `destinations` sent with a play or a trigger may name cards the player has not seen. A right answer still works. A wrong one is no longer refused: the card is played without it and the player is asked at the look. Without `sentByPlayer` it is refused as before.
- **Modes in two steps:** when a mode asks for its card only in a later step, send the mode first and the card at the next prompt. This applies to Wrong Lever! (first mode), This Is Business (second mode), and the "you may play" modes of Woody - Helping a Friend and Buzz Lightyear - Providing Cover.
- **The opponent chooses:** the player of the card can't name the card for them, not even while playing it. Examples are Gunther - Interior Designer, Sign the Scroll, Ursula's Trickery, Shere Khan - Opportunistic Tycoon and Sudden Chill. The opponent gets the prompt.
- **The Bare Necessities:** play the card first, then choose from the revealed hand at the prompt. Naming the card while playing it is refused, also when that hand was already revealed.
- **A wrong card with a mode** (for example your own card for Madam Mim's opposing character) is refused, and the player chooses again.
- **Undermine:** with 2 players, a target for the +2 sent while playing the card is refused. It was asked for again anyway.
- **Trigger order:** a player who has to choose can't answer while the controller still has several triggers to order.
- **Free plays:** only legal cards are offered. With only forbidden cards no prompt opens, and the log shows a decline.
- **Charles Muntz** is answered with `destinations`. **Ursula, Louis and Zipper** can't be declined.
- **Unseen ink:** never send a slot together with real card ids of ink. A refusal of an answer with a slot always has the same text and the code `INVALID_ACTION_TARGET`.

### Hidden information

- Facedown cards of others have slot ids on the board, `hidden:inkwell:<owner>:<i>` and `hidden:limbo:<owner>:<i>`, also in `cardsUnder`.
- **Your own ink:** you keep the real ids of ink you know. Ink you never saw has a slot id until it is revealed, you look at it, or the game ends. Check code that finds the owner's ink by its real id, such as animations.
- The source of an effect is `hidden:card` when that card is back in a hidden zone. Do not use it as a key.
- No viewer gets the match seed. Public logs, saves and player replays no longer name cards a viewer may not see.
- Cards that reveal the top of a deck now log the card to everyone (15 cards, and Thomas O'Malley). Television Set shows its card only to its player.

### Logs

- New public keys: `lorcana.effect.resolve.privateCardsChosen`, `lorcana.outcome.privateCardsPutOnBottom`, `lorcana.outcome.privateCardReturnedToHand`. New private key: `lorcana.private.effect.resolve.cardsChosen.detail`.
- The count message replaces `targetSelection` when every chosen card is hidden.
- A stack that goes into the inkwell gives one log entry and one trigger for each card.

### Refusals

- New codes: `SHIFT_DISCARD_DUPLICATE`, `SHIFT_DISCARD_SELF`, `DECK_BOTTOM_SHIFT_TARGET_SELF`, `INVALID_EXERT_TARGETS_DUPLICATE`, `PUT_ON_DECK_BOTTOM_TARGET_SELF`, `INVALID_RESOLVE_BAG_AMOUNT`, `MALFORMED_MOVE_INPUT`, `CHOICE_INDEX_REQUIRED`. `ILLEGAL_CHOICE_OPTION` is older but comes up in more cases.
- Unknown keys in `costs`, moves made for an earlier state, and moves without a payload are refused.
- Manual damage, lore and ink drops take whole numbers, 0 or more. The error texts are new, the codes are not.
- A validator that throws returns `EXECUTION_ERROR`.

### Clocks

- Overtime is charged once, and a time loss names a winner who is still in the game.
- A host clock that goes back gives no time, and time runs again at once afterwards.
- With priority clocks a command opens a clock window when there is none, so a host that never calls `grantPriority` sees reserve time run. Chess and dynamic clocks are not affected.

### Bots and speed

- Engine bots no longer look at the real deck before an optional look. They consider every Shift, take a winning quest first, accept deck searches and see more ways to pay a cost, so simulated results change. **Do not compare bot win rates across this pin move.**
- With 3 or 4 players they ignore a player who left.
- Planned answers changed: each mode carries only its own cards, answers to a look, a name or a choice carry none, and cards in another player's hand are never listed.
- The bot always has an answer to a waiting choice in every case we know of: Mystical Tree and Alma Madrigal with many characters in play, Tuk Tuk and Transport Pod when only declining is legal, and discards of more than 8 cards (Goliath - Clan Leader, Prince John's Mirror).
- A bot no longer gets stuck when a character that must be chosen, such as John Smith, is one of many targets. It can now also play Firefly Swarm, Touch the Sky and Metamorphosis.
- Speed was last measured for v0.8.3: 34 to 39 ms per bot action, against about 43 ms for v0.8.2. Later versions were not measured.

### Decks

- Deck checks refuse unknown cards and bad quantities. Deck text with more than 1,000 lines, or a quantity above 999, gives an error entry.

### Interfaces

- **Removed:** `RegistryProvider.warmFor`, `forLogging`, `SecurityManager`, `InputValidator`, `RateLimiter`, `StateSanitizer` and `DEFAULT_SECURITY_POLICY`. The app's `src` uses neither `warmFor` nor `forLogging`, and it imports none of the others.
- **Changed, not used by the app:** `filterReplayForPlayer` and player replay exports need `staticResources`, and the replay export takes `{ role: "judge" } | { role: "player"; playerID; playerView }`.
- **Connections are filtered:** each engine connection now gets only what its player may see. `filterConnections: false` sends the full state and is meant for tests in one process. The app opens no such connection.
- **New:** `bagResolverId` on the board, the optional state field `damageRemovedFromOwnCharactersThisTurn`, `followHostClock`, and a fourth argument of `dispatch`, `{ sentByPlayer: true }`, for a host that passes on what a player typed. Without it `LorcanaServer.dispatch` trusts its caller as before.
- Restoring a snapshot without `cardsMaps` fails instead of making new card ids.
- `lorcana-cards/src/data/canonical-cards.json` still lists `Ij0` without Hunny. The card file is right.
- **Old games:** stored games that used a changed card or a refused answer can replay differently. The app does not replay games of another pin.

## 3. What was fixed, by version

- **0.8.2:** static bonuses are current (Isabela Madrigal - Golden Child), forbidden cards can't be played by an effect, two-name cards match, Shift costs need different cards.
- **0.8.3:** hidden cards and the seed stay hidden, answers a prompt does not allow are refused, every way out of the discard fires its triggers.
- **0.8.4:** 72 card files follow their printed text. The widest fix: "challenges another character" no longer triggers on a location (17 cards).
- **0.8.5:** order of triggers, undo limits, blind ink, Bodyguard, John Smith, Merlin's Wand, clocks, bots.
- **0.8.6:** cards that reveal the top of the deck, Shift with lost keywords, replaced banishes, stacks into the inkwell, slots for unseen ink.
- **0.8.7:** guesses at unseen ink, long deck text, payment choices of bots.
- **0.8.8:** the search bot and players who left (371), moves passed on by the server adapter (372).
- **0.8.9:** cards sent along with an answer that asks for none (374), a bot stuck on a forced target (375), filtered connections (370) and a client that works on them (373), guesses at an opponent's hand (376).

- **0.8.10:** the bot's missing answers (377, 378, 382, 383, 385), Glimmer vs Glimmer and Bounce against John Smith - Undaunted Protector (379), guesses at the cards on a deck (380), and random games with real cards as a standing check (384).

## 4. Results (fivem)

| Suite | v0.8.2 | aedd75d77 |
|---|---|---|
| Engine | 1879 pass, 1 fail | 2124 pass, 0 fail |
| Cards | 12044 pass, 7 fail | 12373 pass, 0 fail |
| Server adapter | 52 pass | 60 pass |
| Interaction | not recorded | 61 pass |
| Types package | not recorded | 78 pass |

- The type checks of the engine, cards and adapter have 0 errors.
- Bot games: 100 with 2 players and the registry check, 40 with 4 (Coconut) and 40 with 3 (Pod). All have a winner, with no issues and no refused bot move.
- Simulator: 1623 pass, 0 fail, one process per file.
- The bot against every card: 11,130 starts, none stuck.
- **New: random games with real cards**, 2 to 4 players, 566 games on this commit, no faults. Every step checks for a stuck player, a crash, a card of another hand among the offers, and that the one move it plays is accepted. What each player can see is checked at every fifth step.
- **Reviews of v0.8.10:** while it was built, an independent reviewer (a different model) found that an extra field made guesses free again and that a big discard took the bot 22 seconds; both are fixed and confirmed. A second, fresh reviewer read the whole version for the release and found no blocker. Its findings on big discards and on this note are fixed in the last commit, which has its own tests and all runs above but no further independent review.
- **Release review of v0.8.9:** a fresh independent reviewer (a different model) read the whole range and confirmed it after two rounds of fixes. It found that the player of a card could still choose what an opponent discards (Shere Khan, Sign the Scroll, Ursula's Trickery) and that the bot listed cards in an opponent's hand. Both are fixed. In more than 2 million old and new answers compared on 854 cards, the last fix refuses only one more kind of answer, The Bare Necessities above.
- The app's own suites were **not** run on this pin.

## 5. Known, not fixed

- **Engine client only:** before the server answers, a search of your own deck can look as if it found nothing, and a few labels in another player's prompt differ. The app does not use this client.
- **386, planned for v0.8.11:** the bot can take seconds to list its moves on a very crowded board (30 characters a side). That is as old as v0.8.9 at least. New: when Transport Pod or Tuk Tuk can only be declined, finding that out takes about 0.3 s with 20 characters.
- **Triggers of another player:** a player who has to answer another player's trigger (Friar Tuck) could name a card in that player's hand on an earlier commit. The new rule refuses it, but this card was not tested again.
- **367:** in the shared replay store, a player who already has copies of old saves gets them copied once more.

## 6. Rulings to confirm

Made by the agent from the rules. The owner can overrule them.

- 330: ink its owner never saw is hidden from the owner too.
- 336 (Hades - Ruthless Tyrant): the cards are drawn even when the damage is prevented.
- 338: Graveyard of Christmas Future can be banished with nothing under it. No official answer was found.
- 341: an effect on both characters under a Duo Shift stays twice.
- 354: a host clock that is never corrected gives a player the step back once.
- 365: unused security code was removed instead of repaired.
- 369: the server's own event and the log of a named card keep the masked text.
- 370: connections are filtered unless a host turns it off.
- 374: a mode whose card comes in a later step is answered in two steps (cards listed in section 2).
- 373: small differences between the client's and the server's board are accepted (listed in section 5).
- 376: a card in an opponent's hand can't be named before a prompt offers it, so "yes" and the card can't be sent together.
- 380: a wrong guess at a deck costs the play instead of being refused.
- 381: targets sent with a character, item or location stay ignored.
- 372: the server adapter does not trust its caller, so it refuses manual moves.

## 7. Way back

Set `.tcg-engines-pin` back to `5b6497aa5b018e8fe61feca0d9fdded7e86b7c94`. Games started on the new pin end, as with any pin move.

## Cards to check again (84)

These card files changed since the old pin. Other cards can play differently too, through the engine changes above.

- Anita Radcliffe - Dog Lover
- Aunt Cass - Biggest Fan
- Belle - Mechanic Extraordinaire
- Belle's Favorite Book
- Bruno Madrigal - Oasis Oracle
- Calhoun - Courageous Rescuer
- Captain Hook - Conniving Pirate
- Charles Muntz - Obsessive Explorer
- Chernabog's Followers - Creatures of Evil
- Daisy Duck - Trendy Traveler
- Donald Duck - Daisy's Date
- Elisa Maza - Intrepid Investigator
- Fairy Godmother - Magical Benefactor
- Fix-It Felix, Jr. - Pint-Sized Hero
- Fragile as a Flower
- Genie - Supportive Friend
- Goliath - Guardian of Castle Wyvern
- Goofy - Extreme Athlete
- Goofy - Set for Adventure
- Grand Pabbie - Oldest and Wisest
- Grandma Wu - Fierce Red Panda
- Hades - Ruthless Tyrant
- Hero Work
- I'm Stuck!
- Iago - Out of Reach
- Imperial Proclamation
- Invited to the Ball
- Isabela Madrigal - Caring Cultivator
- Isabela Madrigal - Such a Lovely Voice
- John Smith's Compass
- King of Hearts - Monarch of Wonderland
- Lenny - Toy Binoculars
- Little John - Impermanent Outlaw
- Lose the Way
- Louis - Endearing Alligator
- Lucky - The 15th Puppy
- Mad Hatter - Unruly Eccentric
- Madame Medusa - Deceiving Partner
- Ming Lee - Giant Red Panda
- Minnie Mouse - Dazzling Dancer
- Moana - Island Explorer
- Mrs. Incredible - Determined Rescuer
- Mulan - Imperial General
- Mulan - Reflecting
- Nick Wilde - Soggy Fox
- Olaf - Carrot Enthusiast
- Oswald - The Lucky Rabbit
- Pluto - Rescue Dog
- Pongo - Determined Father
- Pot of Honey
- Prepare Your Bot
- Promising Lead
- Queen's Sensor Core
- Rapunzel - Gifted Artist
- Raya - Fierce Protector
- Safety Rope
- Scrooge McDuck - On the Right Track
- Simba - King in the Making
- Sir Pellinore - Seasoned Knight
- Sisu - Uniting Dragon
- Sleepy Hollow - The Bridge
- Snuggly Duckling - Disreputable Pub
- Sudden Scare
- Sugar Rush Speedway - Finish Line
- Sugar Rush Speedway - Starting Line
- Syndrome's Remote
- Tanana - Wise Woman
- Television Set
- The Bitterwood - Underground Forest
- The Madrigal Family - Every Generation
- The Matchmaker - Unforgiving Expert
- The Robot Queen
- They Never Come Back
- Tigger - Hunny Barbarian
- Tinker Bell - Insistent Fairy
- Ursula - Deal Maker
- Ursula - Deceiver of All
- Winnie the Pooh - Hunny Wizard
- Winter Camp - Medical Tent
- Wreck-It Ralph - Ham Hands
- Yokai - Enigmatic Inventor
- Zeus - Mr. Lightning Bolts
- Zipper - Astute Decoy
- Zootopia - Police Headquarters
