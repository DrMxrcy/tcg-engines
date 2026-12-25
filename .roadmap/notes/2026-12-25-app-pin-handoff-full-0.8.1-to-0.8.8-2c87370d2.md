# Full pin handoff for the app: 5b6497aa5 (v0.8.1) -> 2c87370d2 (engine v0.8.8, released)

> **Superseded** by [the full handoff for v0.8.9](2026-12-25-app-pin-handoff-full-0.8.1-to-0.8.9-1ed9b9ee7.md). Do not use this one.

Date: 2026-12-25. From the engine roadmap to illumineer.ink. No app file was changed.

The app is on engine v0.8.1 and skips seven versions. **This note is enough on its own.** Where the notes of the versions in between differ, this one is right.

| | |
|---|---|
| New pin | `2c87370d2d75c2824cb1a96f28a9018d69aafed7` |
| Old pin | `5b6497aa5b018e8fe61feca0d9fdded7e86b7c94` |
| Repository, branch | DrMxrcy/tcg-engines, `ink/app`: a fast-forward of 192 commits |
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

Points 3 to 7 come from reading the app's code, not from running it on the new pin.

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
- Speed was last measured for v0.8.3: 34 to 39 ms per bot action, against about 43 ms for v0.8.2. Later versions were not measured.

### Decks

- Deck checks refuse unknown cards and bad quantities. Deck text with more than 1,000 lines, or a quantity above 999, gives an error entry.

### Interfaces

- **Removed:** `RegistryProvider.warmFor`, `forLogging`, `SecurityManager`, `InputValidator`, `RateLimiter`, `StateSanitizer` and `DEFAULT_SECURITY_POLICY`. The app's `src` uses neither `warmFor` nor `forLogging`, and it imports none of the others.
- **Changed, not used by the app:** `filterReplayForPlayer` and player replay exports need `staticResources`, and the replay export takes `{ role: "judge" } | { role: "player"; playerID; playerView }`.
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

## 4. Results (fivem)

| Suite | v0.8.2 | 2c87370d2 |
|---|---|---|
| Engine | 1879 pass, 1 fail | 2098 pass, 0 fail |
| Cards | 12044 pass, 7 fail | 12308 pass, 0 fail |
| Server adapter | 52 pass | 60 pass |
| Interaction | not recorded | 61 pass |
| Types package | not recorded | 78 pass |

- The type checks of the engine, cards and adapter have 0 errors.
- Bot games on this commit's code: 100 with 2 players and the registry check, 40 with 4 (Coconut) and 40 with 3 (Pod). All have a winner, with no issues and no refused bot move.
- Simulator: 1623 pass, 0 fail, one process per file. This ran just before the last small change, to which state object a connection is sent.
- **Release review of 0.8.8:** a fresh independent reviewer (a different model) read the range. 371 and 372 are done as planned. It found that filtering connections by default (370) broke the engine's own client, so the filter is now off unless a host turns it on, and 370 moved to v0.8.9. The reviewer confirmed that fix in 40 bot games compared with v0.8.7 and found one small difference, which is fixed. That last fix had self-review and the suites only.
- The app's own suites were **not** run on this pin.

## 5. Known, not fixed

- **374:** an answer to a prompt can add targets the prompt did not ask for, and that can tell which cards are ink. **Keep building answers from the choices the server listed, and never pass a player's own arguments on.**
- **370 and 373:** the engine's own connections send the full state, and its client can't work on a filtered one yet. The app uses neither.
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
