# Changelog (internal)

_Full work log — every item, including internal/dev work. The curated public changelog is CHANGELOG.md._

## v1.0.0 — (in progress)

### 🐛 Fixed
- (pending) Lorcana simulator: two tests of the e2e page helper fail since the harness path changed
- (pending) Bot: some challenges that an opposing ability answers still count as free

### ⚡ Improved
- (pending) Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps
- (pending) Take the upstream public sync 2026-W53 (upstream PR 250) into ink/app after it merges
- (pending) Offer our Lorcana fixes upstream again from the new history (PRs 236 and 237 were closed by the reset)
- (pending) Follow-up: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data — remaining steps

## v0.9.0 — 2027-01-01

### ✨ New
- Bot: quest with Support first when it makes a strength-based removal lethal
- Bot: take a challenge that costs nothing before questing
- Bot: human-like mistakes, more likely when moves are close and never on an obvious win
- Bot: an Expert level that looks ahead to the end of the turn, only if it beats the improved bot

### 🐛 Fixed
- Lorcana: the bot plays its cards before it inks, so it misses the dearer card one more ink would pay for
- Lorcana: bot strategies labelled public plan with the opponent's full decklist
- Lorcana: the bot counts a Shift at the full price of the card and ranks it after every plain play
- Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
- Lorcana: the bot banishes, damages and returns its own characters when an effect lets it choose any character

### ⚡ Improved
- Bot match runner: paired games between two bots with a win rate, its error and an early stop

## v0.8.12 — 2026-12-31

### 🐛 Fixed
- Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger
- Lorcana: a character shifted by an effect ignores the choice to enter exerted
- Lorcana: a revealed character is played without the question to enter exerted
- Lorcana: the challenge preview shows damage on the defender that Beast takes
- Lorcana: Beast - Selfless Protector takes damage aimed at a location
- Lorcana: the challenge preview shows a shield for damage that Beast takes

### ⚡ Improved
- Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data

## v0.8.11 — 2026-12-31

### 🐛 Fixed
- Lorcana: the bot takes seconds to list its moves on a very crowded board
- Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced
- Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)
- Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer
- Lorcana: moved damage may leave John Smith out as the source
- Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played
- Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters
- Lorcana: Vaiana (P2-026) does not count as Moana
- Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined
- Lorcana: a timed keyword outlasts the same keyword from a static ability
- Lorcana: Retro Evolution Device forces you to play a character from hand
- Lorcana: a deck with one copy of The Glass Slipper passes validation
- Lorcana: Retro Evolution Device plays nothing when the banish is replaced
- Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain
- Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand

## v0.8.10 — 2026-12-25

### 🐛 Fixed
- Lorcana: the bot has no answer for Mystical Tree at the start of a turn
- Lorcana: the bot has no answer when declining Tuk Tuk is the only legal one
- Lorcana: Glimmer vs Glimmer passes the check and then fails against John Smith
- Lorcana: a refused guess tells which cards are on top of your own deck
- Lorcana: targets sent while playing a character, item or location are ignored instead of refused
- Lorcana: the bot has no answer when it must discard more than 8 cards
- Lorcana: the bot has no answer when declining Transport Pod is the only legal one
- Lorcana: the bot has no answer to a target choice of Alma Madrigal

### ⚡ Improved
- Lorcana: random games with real cards check every step for stuck moves and hidden cards

## v0.8.9 — 2026-12-25

### 🐛 Fixed
- Lorcana: the engine server sends the full game state to every connected player
- Lorcana: a client that knows only its own view refuses a few legal moves
- Lorcana: an answer to a prompt can add targets the prompt did not ask for
- Lorcana: the bot can miss the only target Do Your Worst allows
- Lorcana: a card sent along with an opponent's discard tells whether it is in their hand

## v0.8.8 — 2026-12-24

### 🐛 Fixed
- Lorcana: the search bot counts the lore of a player who left
- Lorcana: the server adapter accepts the real card id of ink the player never saw

## v0.8.7 — 2026-12-24

### 🐛 Fixed
- Lorcana: matching deck text with unknown card names is slow
- Lorcana: the bot is offered no payment when it can discard more than eight cards
- Lorcana: a manual move accepts amounts that are not whole numbers
- Lorcana: with 3 or 4 players the bot can score targets against a player who left
- Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice
- Lorcana: a state sent in compact form loses the cards revealed at that time
- Lorcana: reading compact states keeps memory for every match
- Lorcana: the unused command checks in security.ts do not do what they say
- Shared: the native protocol schema files are out of date and their test fails
- Shared: a deleted old replay comes back when the page is loaded again
- Shared: the mobile board test for the scroll cue fails in simulator-ui
- Lorcana: a player can choose ink they never saw by its real card id

## v0.8.6 — 2026-12-24

### 🐛 Fixed
- Shared: a crafted replay file can use up all memory on import
- Shared: deck text with a very long line or millions of blank lines is slow to read
- Shared: a replay step with a bad list position breaks playback
- Shared: after one failed refresh the game connection can drop for good
- Shared: one storage error hides the saved replays until the page is reloaded
- Lorcana: Shift does not carry over keywords lost and classifications gained for the turn
- Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone
- Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang
- Lorcana: a static strength bonus that is dropped once is not given back in the same calculation
- Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order
- Lorcana: the bot may not plan a chosen exert cost when there are more cards than needed, or a Shift with several targets
- Lorcana: a prompt to choose facedown ink names cards the chooser never saw
- Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one
- Lorcana: a host clock that jumps far back charges nobody until it catches up
- Lorcana: the bot never moves to a location when it has to pay with ink drops

### ⚡ Improved
- Lorcana: measure the speed and small-gap findings of the review and file only the proven ones
- Lorcana: small leftovers of the v0.8.5 release review

## v0.8.5 — 2026-12-24

### 🐛 Fixed
- Lorcana: a "you may" look at the deck accepts an answer sent before the cards are shown (Priscilla - Efficient Clerk, Cinderella - Unintentional Icon)
- Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)
- Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
- Lorcana: a finished game can be undone after a concede or a winning quest
- Lorcana: a shuffle can be undone
- Lorcana: keeping the whole hand as the last mulligan can be undone after turn 1 has started
- Lorcana: a required target can be left out when another part of the effect is filled
- Lorcana: the check on which card an effect may play can be skipped
- Lorcana: an activated ability accepts a choose-one mode that does not exist
- Lorcana: targets are accepted unchecked when a prompt has no legal card
- Lorcana: a looked-at or revealed card can still be located after it moves or the deck is shuffled
- Lorcana: a "next turn" effect ends the same effect that is active this turn
- Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
- Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
- Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
- Lorcana: a Bodyguard this attacker cannot challenge still protects the others
- Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
- Lorcana: Merlin's Wand discounts every card when no name was chosen
- Lorcana: Maleficent & Diablo - Evil Incarnate is not offered her ink Shift with fewer than five characters in the discard
- Lorcana: "for each" repeats keep the first target when the target is written another way
- Lorcana: a discard mode is offered when no card fits its filter
- Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
- Lorcana: one card may pay two exert costs of the same ability
- Lorcana: the bot reads its real deck before a look at the top cards
- Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
- Lorcana: the deck-aware bot can play a card before a quest that wins the game
- Lorcana: skipping a stalling player clears the game log and restarts event numbers
- Lorcana: a clock that runs backwards gives a player extra time
- Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes
- Lorcana: a private value inside another private value reaches a player who may not see it
- Lorcana: the state prepared for logging still holds every hand and deck
- Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)
- Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand
- Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)
- Lorcana: a player replay that starts mid-game may leave out the top card shown by Merlin's Cottage
- Lorcana: Graveyard of Christmas Future banishes itself with no card under it (needs a ruling)
- Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches
- Lorcana: the test client reports success when a move fails while it executes
- Lorcana: the bot counts locations and Reckless characters when it checks for a winning quest
- Lorcana: Mim's Malice is refused when John Smith is the character the damage moves to
- Lorcana: ink its owner has seen turns nameless again after a reveal or a look
- Lorcana: after a skipped turn the next player cannot undo to the start of their turn
- Lorcana: the client reports success when the server refuses an undo

### ⚡ Improved
- Lorcana: replay the review cases on the v0.8.4 fixes and replace the tests that check nothing
- Lorcana: close the test gaps the v0.8.5 release review found

## v0.8.4 — 2026-12-24

### 🐛 Fixed
- Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell
- Lorcana: facedown cards under a character can be identified by every viewer (Boost)
- Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards
- Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player
- Lorcana: the player filters for saves and replays keep every hand and deck
- Lorcana: 28 skipped card and engine tests and 123 assertions that never run
- Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)
- Lorcana: declining a chosen player's "you may" drops the later steps of the ability
- Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)
- Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)
- Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play
- Lorcana: Sudden Scare can target your own character
- Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)
- Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)
- Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)
- Lorcana: Winter Camp - Medical Tent heals a Hero twice instead of once for 4
- Lorcana: Belle's Favorite Book can banish itself as its own cost
- Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)
- Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)
- Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)
- Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)
- Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)
- Lorcana: undo on the server path reverts only the automatic trigger, not the move
- Lorcana: MegaBot can be chosen as its own target
- Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card
- Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)
- Lorcana: the projected board gives every viewer the real ids of facedown ink
- Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell
- Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long
- Lorcana: an activated "choose one" ability accepts a mode with no legal card while another mode has one
- Lorcana: a cost you can no longer pay still pays out, and damage an opponent removes counts as yours (Finish Line, Syndrome's Remote, Bruno, Aurora)
- Lorcana: your own view shows the id of your facedown Boost card, loses which offered card is under which character, and forgets that you already inked
- A banished character is no longer moved to a location, and you can no longer pick the character you banished as the cost.
- The Plank only accepts a target that fits the option you chose.
- Ten more cards follow their printed text, including Aunt Cass - Biggest Fan, Tigger - Hunny Barbarian and Scrooge McDuck - On the Right Track.
- "You may search your deck" asks yes or no first and shows the cards only after you say yes. You may also take nothing, and your deck is shuffled either way.
- Cards you played this turn still count after you put them facedown into your inkwell.

## v0.8.3 — 2026-12-24

### 🐛 Fixed
- Lorcana: a hidden inkwell card carries its name and stats after a judge projection
- A move can no longer be undone after it has drawn you a card.
- Saying no to a later part of an ability no longer cancels the parts that must happen.
- Lorcana: malformed move input makes a validator throw instead of refusing the move
- Lorcana: "remove up to N damage" accepts a fractional amount
- Lorcana: the server move path accepts prevStateID and ignores it
- Cards you discard to pay for Shift now count as discarded for other abilities.
- Overtime on the clock is counted once.
- A game that ends on time always names a winner who is still playing.
- Lorcana multiplayer: number-like player IDs change the turn order
- Lorcana: the bot's repeated-state counter survives undo and could make it concede
- Lorcana: the deck validator accepts unknown cards and negative quantities
- Lorcana: deck-list text parsing has no quantity limit and a slow pattern
- Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs
- Sir Pellinore no longer gives Support to himself.
- "Can't ready at the start of their next turn" now lasts through that turn on your own characters too.
- Every printing of Winnie the Pooh - Hunny Wizard now counts as a Hunny character.
- Lorcana: the live server keeps every past state in stateHistory, which nothing reads
- Lorcana: the bot no longer rebuilds deck profiles for every target choice; it still lists every target combination, on purpose
- Sing Together is no longer offered when you can't play actions.
- Lorcana: a filtered player view still carries the match seed and draw count
- Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have
- More ways of taking a card out of your discard now trigger the abilities that watch for it.
- Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one
- Merlin's Wand now gives its discount for either name of a character with two names.

### ⚡ Improved
- Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
- Coconut: add the missing cases to six thin card tests
- Shared code: review the packages Lorcana depends on and fix the proven bugs

## v0.8.2 — 2026-12-23

### 🐛 Fixed
- Lorcana: moves use stale static bonuses after a lore or this-turn change (Isabela Madrigal - Golden Child quests for 4 instead of 1)
- Lorcana: a random discard from the opponent's hand can be undone after the card is seen
- Lorcana: a look-and-play effect resolves a card its player is not allowed to play (Pete - Games Referee against Robin Hood - Sharpshooter)
- Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)
- Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)
- Lorcana: Shift discard and exert-items costs accept the same card twice, and Shift accepts itself as payment
- Lorcana: a Shift with a discard cost is offered when the cost cannot be paid
- Lorcana: cards put on the bottom of the deck in a random order use Math.random, so replay and crash recovery can differ (Come Out and Fight)

## v0.8.1 — 2026-12-22

### 🐛 Fixed
- Lorcana multiplayer: a challenging player who picked "discard a card" for Flynn Rider and leaves before choosing the card leaves Flynn's player with no lore

## v0.8.0 — 2026-12-22

### ✨ New
- Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps

### 🐛 Fixed
- Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)
- Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play
- Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect
- Lorcana: skipping an impossible free play tells opponents what is not in the hand
- Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck

### ⚡ Improved
- Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps

## v0.7.0 — 2026-12-22

### ✨ New
- The computer opponent holds on to its Shift cards when it is ready to use them.

### 🐛 Fixed
- Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots
- Lorcana: with no playable Robot, the planner offers Syndrome - Out for Revenge answers that do nothing (cards in play, non-Robots, too expensive Robots)
- Lorcana: the controller of Flynn Rider, Tiana or Source of the Vine gets a needless prompt before the challenging or current player chooses
- Lorcana: Bad-Anon - Villain Support Center can lock the game when no card in hand has the Villain's name
- Lorcana: the bot activates abilities such as Sugar Rush Speedway - Starting Line without a target

## v0.6.0 — 2026-12-22

### ✨ New
- Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources
- Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text
- Lorcana: grant Shift to cards outside play (Mickey Coconut)
- Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)
- Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist
- Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned
- Coconut preset (25 lore) and a 4-player Coconut bot gate

### 🐛 Fixed
- Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup
- Coconut Stitch - Rock Star: the +1 {L} always goes to the character just played, the player is never asked to choose
- Lorcana multiplayer: a player who leaves while a challenge waits on their choice strands the challenge, and its damage lands on a later turn
- Lorcana server adapter: the coconut preset cannot seat a real Coconut, its definition is missing from the card catalog

### ⚡ Improved
- Coconut: record the rulings for questions no official source answers

## v0.5.0 — 2026-12-20

### ✨ New
- Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins
- Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent
- Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)
- Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players
- Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)
- Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate

### 🐛 Fixed
- Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game
- Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20
- Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)
- Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects
- Lorcana: zonesAtTrigger is recorded when the trigger is enqueued, so a lethal Shift entrant's own this-card/trigger-source effect still finds it in the discard
- Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)
- Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role
- Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)
- Lorcana: characters put into play by search-deck or return-from-discard "play" destinations skip entry damage, the lethal-damage check and the play event
- Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)
- Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped
- Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check
- Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn
- Lorcana multiplayer: a card id passed to the chosen-opponent prompt is accepted without progress, so bots loop on Do You Want to Build A Snowman? until the action limit
- Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats
- Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player
- Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player
- Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats
- Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped
- Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game
- Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player

### ⚡ Improved
- Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card

## v0.4.0 — 2026-12-20

### ✨ New
- Headless telemetry gives lore and ink per turn for each player, and the turn a player first reaches 20 lore.
- Headless telemetry records, for each banish, challenge or forced discard, the acting card and the target, with owners.
- Headless games accept an optional mulligan callback; the bot's opening plan per ink pair is exported.
- The bot's per-card roles (removal, sweeper, must-answer threat, evasive threat, synergy anchor) are exported.
- Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints

### 🐛 Fixed
- Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)
- Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant
- Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
- Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)
- Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)
- Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"
- Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)
- Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)
- Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true
- Lorcana: Metamorphosis can shift Anna - Soothing Sister from the discard even when no card left a discard this turn (her Shift 0 condition is skipped)
- Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)
- Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)
- Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)
- Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)
- Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)
- Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)
- Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)
- Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)
- Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)
- Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)
- Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically
- Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time
- Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage
- Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card
- Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification
- Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's
- Lorcana: static-effect registry Pass 1 stat and count logic does not see classifications granted by Pass 1.9 (Hades - King of Olympus misses Villains from The Thunderquack)
- Lorcana: "whenever you play a damaged or exerted character" observers miss a character that enters with lethal damage and is banished before triggers are processed
- Lorcana: play-card effects restricted by filter.name (e.g. Widow Tweed, "named Tod") auto-pick when two different versions of that name are playable
- Lorcana: self play triggers with an exerted or damaged condition read live state after a lethal entrant is banished (Merida - Wisp Conjurer FOCUSED ENERGY)
- Lorcana: engine-internal eventSnapshot fields (zonesAtTrigger, subjectStateAtPlay) reach every viewer through projected pendingEffects

### ⚡ Improved
- Each official card clarification in LorcanaJSON is checked against the engine; mismatches become bugs.
- App handoff 2 ask 3. Input: the app's ranked list (pending). Per card verdict: verified / inconclusive / no model; every fix ships with a card test.
- Triage app handoff 3: 11 suspected card-rules bugs from another client's community reports, plus a Support-then-removal bot idea

## v0.3.0 — 2026-12-19

### ✨ New
- Oswald - Unpredictable Rabbit (D23 #0, January 2027) gets an engine definition and a test.

### 🐛 Fixed
- Lorcana: no test covers per-player gain-lore replacement or that a blocked player does not consume it; base-0 gain-lore now returns before the replacement runs
- Lorcana: Hades - Dark Usurper format test uses a stub lookup and the lore-win guard test asserts nothing; public inkwell reveal still logs as a look
- Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked
- Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused
- Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)
- Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest
- Lorcana: with 10 or more ready items and the first one unusable, the exert-items cost search hits its 64-check cap and still hides a legal play
- Lorcana: an any-number discard treats selection state already on the input as the first discarder's answer (chosen-player discards, EACH_OPPONENT played with targets: [])
- Lorcana: reveal windows follow card ids after the card leaves the revealed zone, so a moved card stays identifiable (Mirabel song put on deck, Hades inkwell card returned at random by Ink Geyser)
- Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice
- Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first
- The bot must quest with a ready Adventurous character instead of stalling at pass-turn.
- Enters-exerted and enters-with-damage now apply before the card is in play, per CR 2.3.0.
- Lorcana: the bot can still loop a character between two different free locations to the action limit (BUG-73 gap)
- Lorcana: deck format definitions omit Hyperia City (set 14) and the current Core ban list
- Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print
- Lorcana: five printed-Alert cards have no Alert keyword ability (set10-142, set11-142, set11-180, set12-143, set12-178)
- Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)

### ⚡ Improved
- More of the engine and card catalog is covered by automated tests.
- Pins the October 2026 Hyperia City release-note rulings the engine has no test for.
- Engine comments cite CR 2.3.0 numbering (6.7.6 active-first, 6.7.8.1 played-during-resolution).
- Every engine card is compared with two card-data sources; text, name and stat mismatches are listed and routed.
- App handoff 2 ask 6 confirms this target (funkmetalbass/lorcana-deck_design, run.py manifest, Sets 1-14). The repo has no licence: read it for ideas only, copy no code or text.
- Hades sits in placeholder folder 015 with set id set15; the real Set 15 needs both. Move it to a promo folder and set id, keep its three printing ids, aux kv, printing metadata and identity-registry entries, and keep it illegal in every format.

## v0.2.0 — 2026-12-19

### ✨ New
- From the CHORE-26 / FEAT-25 promo audit (dlpromos.ink 2026-12-04). Not reprints: need rules text from an official source before any card script.

### 🐛 Fixed
- Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried
- Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden
- Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player
- Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)
- Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song

## v0.1.3 — 2026-12-18

### 🐛 Fixed
- Cards revealed from a search are shown to every player.
- Looking at an opponent's hand shows it only to you.
- Your private looks at your deck stay private.
- The computer opponent no longer gives up when it cannot use an optional ability.
- The computer opponent no longer loops forever moving between locations.
- The list of legal plays matches what the rules allow.
- Desperate Plan resolves when you discard nothing.
- The computer opponent can answer more kinds of choices instead of giving up.
- Songs you can sing thanks to a sing-cost boost show up as playable.
- Found by the BUG-84 review (2026-12-12): planner.ts matchesScryFilter default branch returns true for filter types the manual validator (scry-effect.ts) does check: has-classification (11 destination filters), has-keyword, is-song. The bot can plan a choice the move refuses; may feed BUG-77 bot concessions. Fix: make the planner use the same filter evaluation as the validator.
- Lorcana: Juju - Mama Odie's Companion's mandatory move-damage softlocks when no legal pair exists (stack only, from the fork PR #1 damage-move-sides validator)
- Lorcana: the next player's discard-choice starts with the previous player's targets pre-selected (Friar Tuck - Priest of Nottingham, Search for Clues)
- Lorcana: reveal-to-all windows never expire, so a revealed card that is played or put back in the deck stays visible to the opponent (search-deck, reveal-top-card, reveal-and-route, reveal-until-match)

## v0.1.2 — 2026-12-18

### ✨ New
- Asked by the app (project-ink #1323 nightly sim corpus, #1326 chat gauntlet), 2026-12-12. FEAT-88 profiling on hp: buildStaticEffectRegistry is rebuilt on every rules evaluation, about 15-20% of per-move time in bot-vs-bot games. Cache it per state and invalidate on any change to cards in play or active effects. Shared rules code: needs an exact-equivalence gate (audit repro suite plus the 1,200-game seeded fuzz with identical per-seed outcomes before and after) and a benchmark showing the gain. Lands on ink/app.

### 🐛 Fixed
- Chernabog's ability works as printed.
- Raya readies one of your characters at a location, as printed.
- Honey Lemon's discard costs 2 ink.
- Four cards' activated abilities cost what is printed.
- Search and return effects only take the card type they name.
- The Queen only discards a Princess or Queen, as printed.
- Kenai readies the chosen character even when it has no damage.
- Declining Prophetic Vision's play does nothing more.
- King Candy's opponent must banish a character.
- Namaari can only choose another character.
- Isabela and Raya's protections last until your next turn.
- "During your turn" abilities only trigger on your turn.
- Moana's set 9 printing only affects the Princesses it readied.
- Optional card effects ask before they happen.
- Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
- Lorcana: Focused Search lets any character card be revealed, not only one named Kevin (scry name filter ignored)
- Lorcana: Ursula's Lair - Eye of the Storm returns characters banished here by any means, not only in a challenge
- Lorcana: Closet Door Portal plays a revealed card of any cost for free (cost 6 or less not enforced)
- Lorcana: a card put into the inkwell from play by an effect is not counted as inked this turn (Chicha - Dedicated Mother and "second card inked" checks)
- Lorcana: each-player choices (discard-choice loop) start with player one instead of the active player
- Lorcana: reveal-hand, composed reveal and reveal-inkwell windows never expire, so a revealed card later moved into a deck stays visible

## v0.1.1 — 2026-12-12

### ✨ New
- The app can simulate games forward much faster for its bot.
- Lorcana: headless sim speedups for the app's CPU sim corpus (#1323) and swap gauntlet (#1326): headless option, reusable match template, per-game telemetry summary

### 🐛 Fixed
- Hidden Trap and MegaBot let you pick one of their two effects again.
- Items whose effect depends on a condition can be used as the printed rules allow.
- Deck rules printed on cards are checked when a deck is built.
- Mulligans shuffle the deck and only change your own hand.
- Triggered abilities after a challenge resolve in the right player order.
- Effects that last until your next turn end when that turn starts.
- Temporary Resist and Challenger bonuses end at their own times.
- Abilities with an "if" check it at the right moment.
- Four cards whose bonus never happened now give it.
- Chief Bogo triggers only on the opponent's turn.
- Gantu's extra cost is actually paid.
- One-time discounts are used by the next matching card, however it is played.
- Location move discounts add up correctly and Raksha's works once a turn.
- Reckless forces a challenge exactly when the card has Reckless.
- Locations can still be challenged while Restoring Atlantis protects characters.
- Items ready normally under Marshmallow's limit.
- Mr. Big checks the challenger's current strength.
- Peter Pan stops all lore gain, and blocked lore triggers nothing.
- Bodyguard protects correctly against attackers that can challenge ready characters.
- Simultaneous lore wins follow the rules' turn order.
- Characters reduced to 0 willpower are banished as the rules say.
- Delayed "start of your next turn" effects fire on your very next turn.

### ⚡ Improved
- Every card ability is checked so hidden rules mistakes are found and fixed.
- Every engine change is checked against a large set of known rules cases and simulated games.

## v0.1.0 — 2026-12-12

### ✨ New
- Lorcana: match rule options for Pack Rush: hand size, lore goal, empty deck, starting ink (upstream PR #237)
- Promo printings with no engine file of their own: 22 across P1, P2, C2 and P4, plus 4 Challenge promos numbered differently

### 🐛 Fixed
- Fixed on fork commit ad53549455a4b08a7024ab435f331a8ce61d852b (fix/lorcana-ambush-damage); upstream issue not yet posted
- Lorcana: automated scry planner reads the bottom of the deck (upstream #235)
- Lorcana card tests, group A: 17 stale look/scry/top-of-deck tests fail at 6de59de1
- Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played
- Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)
- Lorcana card tests, group D: 3 tests assert an old event-log shape
- Lorcana engine suite: 2 tests new at 6de59de1 fail
- Lorcana: Leaning Tower of Cheese-a gives Ward at four or more copies, ruling says exactly four (set14-101)
- Lorcana: Gigi - Best in Snow lost her printed Alert keyword (set11-189)
- Lorcana: optional pay-cost inside a trigger cannot be paid with an ink drop (Arthur - Novice Blacksmith set14-185 and kin)
- Lorcana: Anna - Diplomatic Queen pays 2 ink per mode, so the discard mode is free against an empty hand (set5-85)
- Lorcana: Iago, Rapunzel and Gazelle gain-keyword/restriction durations are wrong (set1-80, set8-101, set6-88)
- Lorcana: Dodge! asks Ward and Evasive as two choices and damage moves offer the wrong side (upstream issue #238, fork PR #1)
- Lorcana: Jafar - Lamp Thief puts the wrong card on the bottom (upstream PR #236)
- Lorcana: multi-card filtered scries may still stall the automated planner after the #235 fix (Abby Park, Fred, Belle, Mama Imelda, Roxanne)
- Promo: Pocahontas - Guiding the Tribe (PD1-003) plays a character with cost 1 or less, printed text says cost 1
- Promo: D23 Oswald - The Lucky Rabbit (d23-006) carries older, different rules wording than its base card (and Bruno Madrigal d23-004)
- Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)

### ⚡ Improved
- Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase
- Post the Ambush! upstream issue (blocked on owner OK)
- Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit
- Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope
- Hand the app the 16 D23 promo to engine file mapping to settle the 13 fabricated D23 rows
- Promo definitions: assert each promo equals its base card and remove 18 cosmetic drifts (163 of 182 promo files have no test)
