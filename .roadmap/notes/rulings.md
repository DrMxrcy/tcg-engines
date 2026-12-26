# Lorcana rulings: master list

One place for how the engine reads the rules, and how sure we are. Last checked: 2026-12-25 against the rulebook below.
The plan behind each row holds the full history. Add a row here whenever a plan records a ruling about a card or a rule.

**Strength of a source, strongest first:** official (rulebook or set release notes), Ravensburger staff in chat, moderators and rules regulars in chat, our own reading. Only the first is binding.

**Sources**
- [Comprehensive Rules 2.3.0](https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf), effective 2026-10-16. Check [the resources page](https://www.disneylorcana.com/en-US/resources) for a newer one. "CR" below means this version.
- Release notes: [Hyperia City](https://files.disneylorcana.com/Hyperia-set-notes_EN.pdf), [Attack of the Vine!](https://files.disneylorcana.com/Attack-of-the-Vine-Set-Release-Notes_EN.pdf), [Wilds Unknown](https://files.disneylorcana.com/Wilds-Unknown_SetReleaseNotes_EN.pdf), [Winterspell](https://files.disneylorcana.com/Winterspell_SetReleaseNotes_EN.pdf), [Fabled](https://files.disneylorcana.com/Fabled_SetReleaseNotes_EN.pdf).
- [Format Coconut beta rules](https://files.disneylorcana.com/FormatCoconut_Rules.pdf).
- The official Disney Lorcana TCG Discord server, rules-discussion and rules-questions.

## 1. The engine is wrong today (fix planned for v0.8.11)

| Question | Right answer | Source | Plan |
|---|---|---|---|
| Hades - Ruthless Tyrant, Scar - Heartless Hunter: draw if the damage is prevented or replaced? | No. Damage that Resist lowers to 0 still draws. | CR 6.1.5.1, 6.5.4, 1.9.5. Moderators and regulars: [Hercules thread](https://discord.com/channels/1144046303437930636/1512877056407507020), [Resist or a shield](https://discord.com/channels/1144046303437930636/1144376277164367952/1478421645235327078) | [387](../plans/387-lorcana-hades-ruthless-tyrant-still-draws-when-the-damage-is-prevented-or-replaced.md), ruling in [336](../plans/336-lorcana-hades-ruthless-tyrant-and-scar-heartless-hunter-draw-when-the-damage-they-deal-is-prevented-needs-a-ruling.md) |
| Lilo - Bundled Up with Resist: does a hit lowered to 0 use up her shield? | No. Resist applies first, and then there is no damage to replace. | RAV_Kyle, rules-discussion, 2026-03-02 | [388](../plans/388-lorcana-a-hit-that-resist-lowers-to-0-uses-up-a-damage-shield-lilo-bundled-up.md) |
| Merida - Formidable Archer: does damage lowered to 0 by Resist trigger Steady Aim? | Yes. The damage is still dealt. | CR 1.9.5, whose example is this card | [389](../plans/389-lorcana-damage-that-resist-lowers-to-0-does-not-count-as-dealt-for-merida-formidable-archer.md) |

## 2. No official answer: our reading, may change

| Question | What the engine does | Why, and what is missing | Plan |
|---|---|---|---|
| Graveyard of Christmas Future: may it be banished with no card under it? | Yes, the player may choose to. | A hand of 0 cards can be discarded (CR glossary, "discard"). Nothing found for the card in the release notes, on the web or in the Discord searches made so far (not finished). The owner leans to this answer. | [338](../plans/338-lorcana-graveyard-of-christmas-future-banishes-itself-with-no-card-under-it-needs-a-ruling.md) |
| Two players reach the lore goal in the same check: who wins? | The first in turn order, counted from the active player. | CR 1.8.4 says only "in turn order", and CR 2.1.3 starts turn order with the starting player. "From the active player" comes from unofficial judge notes (Donald Duck - Flustered Sorcerer). | [55](../plans/055-lorcana-when-both-players-reach-the-lore-goal-from-one-effect-the-winner-is-picked-by-object-key-order-not-turn-order.md), [100](../plans/100-lorcana-draw-mill-gain-lore-and-lose-lore-each-player-switches-still-act-in-seat-order-instead-of-active-player-first.md), [152](../plans/152-coconut-record-the-rulings-for-questions-no-official-source-answers.md) |
| "Whenever you pay 2 {I} or less to play a card" (Jessie, Buzz Lightyear, Babyhead): does a free or sung card count? | Yes, 0 ink was paid. | The Wilds Unknown notes say only the total ink paid matters, but do not name free plays. | [126](../plans/126-cross-check-engine-rulings-against-a-second-independent-engine-s-documented-assumptions.md) |
| Is Vaiana (P2-026) the same name as Moana? | No, they are two names. | No source found. Ravensburger card data gives both one deck-building id, which points the other way. | [224](../plans/224-lorcana-same-name-effects-compare-raw-names-and-miss-two-name-cards-and-spelling-variants-one-and-only.md) |
| The active player concedes with 3 or 4 players: is there an End-of-Turn Phase? | Yes, for the players who are left. | CR 2.3.3.4 and 9.2.3 do not say. | [144](../plans/144-lorcana-multiplayer-a-player-who-leaves-concede-deck-out-forfeit-clock-is-removed-and-the-game-goes-on-last-player-wins.md) |
| A player leaves while choosing who goes first, or during the mulligan | The next player on the left takes over the choice, or becomes the starting player. | The rules do not cover it. | [203](../plans/203-lorcana-multiplayer-a-player-who-leaves-during-choose-first-player-or-mulligan-corrupts-setup-or-wedges-the-game.md) |
| John Smith - Undaunted Protector when several characters are chosen | He must be one of them; the rest are free. | CR 6.7.3.3 shows only effects that choose one character. | [304](../plans/304-lorcana-john-smith-undaunted-protector-blocks-choosing-him-together-with-another-character.md) |
| Coconut: Scrooge McDuck, Woody & Buzz Lightyear, John Silver with an empty hand | See the plan. John Silver may discard an empty hand and still draws. | Card text only. For the empty hand also the CR glossary. | [157](../plans/157-coconut-card-data-all-31-coconuts-at-their-current-version-with-a-test-each-and-an-update-checklist.md) |
| Coconut: may a card that allows more copies (Microbots, Dalmatian Puppy) break the limit of 1? | Yes, card text wins. | CR 1.2.1. The beta rules say "no more than 1 copy of any other card" and name no exception. | [158](../plans/158-coconut-deck-validation-60-cards-4-of-the-linked-card-otherwise-singleton-up-to-3-inks-including-the-coconut-bend-to-my.md) |

## 3. Settled by an official source

| Question | Answer | Source | Plan |
|---|---|---|---|
| Several players act in one effect: who goes first? | The active player, then turn order. With several parts, everybody does the first part before the second. | CR 6.7.6, 6.7.6.1 | [95](../plans/095-lorcana-each-player-choices-discard-choice-loop-start-with-player-one-instead-of-the-active-player.md), [100](../plans/100-lorcana-draw-mill-gain-lore-and-lose-lore-each-player-switches-still-act-in-seat-order-instead-of-active-player-first.md), [113](../plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md) |
| The same keyword without a number twice, with different end times (also under a Duo Shift) | The longer one applies. | CR 8.1.2 (new in 2.3.0) | [113](../plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md), [299](../plans/299-lorcana-a-next-turn-effect-ends-the-same-effect-that-is-active-this-turn.md) |
| The same keyword with a number twice | They add up, each for its own time. | CR 8.1.2, 6.4.2.1 | [42](../plans/042-lorcana-temporary-resist-challenger-grants-merge-into-one-value-with-the-longest-expiry.md) |
| Duo Shift: are effects on both characters kept? | Yes, and numbers add up. | CR 8.10.5. The same answer on Discord: [Challenger +2 and +3](https://discord.com/channels/1144046303437930636/1549868475529560175) | [341](../plans/341-lorcana-shift-does-not-carry-over-keywords-lost-and-classifications-gained-for-the-turn.md) |
| "Do A to do B" when A can't be done completely | B does not happen. | CR 6.1.5.1 | [249](../plans/249-lorcana-review-the-engine-parts-the-2026-12-22-adversarial-review-did-not-cover.md), [271](../plans/271-lorcana-the-second-half-of-do-a-to-do-b-happens-when-a-cannot-be-done-hades-ruthless-tyrant-and-three-more.md) |
| "When X, if Y": when is Y checked? | Only when the effect resolves. | CR 6.2.4 | [43](../plans/043-lorcana-trigger-if-condition-effect-checks-the-condition-when-it-triggers-instead-of-when-it-resolves-yzma-transformed.md) |
| An activated ability with a false "if" | It may be used; the cost is paid and nothing happens. | CR 4.4.4, 6.7.2.1 | [33](../plans/033-lorcana-activated-abilities-whose-effect-starts-with-if-cannot-be-used-while-the-condition-is-false-absorbing-bloom-and.md) |
| "Once per turn" and a use that was declined or did nothing | That use does not count. | CR 6.1.1, 6.1.13.2 | [5](../plans/005-lorcana-once-per-turn-triggers-are-queued-and-resolve-with-no-effect-group-c-4-card-tests.md), [231](../plans/231-lorcana-declining-a-later-target-prompt-cancels-a-mandatory-effect-or-drops-the-steps-after-it.md) |
| "Pay less for the next card" and a card played for free or by another cost | The reduction is used up. | CR 4.3.6 | [47](../plans/047-lorcana-pay-less-for-the-next-card-you-play-is-not-used-up-when-that-card-is-played-for-an-alternate-cost-50-cards.md) |
| Several reductions of one cost | They add up. | Hyperia City notes (Mr. Manchas, Belle - Exceptional Writer) | [48](../plans/048-lorcana-move-to-location-cost-reductions-take-the-largest-instead-of-adding-up-and-raksha-fearless-mother-s-once-per.md), [113](../plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md) |
| Searching your own deck when a card matches | You may fail to find it. | CR 7.1.4 | [339](../plans/339-lorcana-the-bot-never-accepts-antonio-madrigal-s-deck-search-and-the-one-step-answer-fails-when-only-one-card-matches.md) |
| Damage that is put on or moved to a character | The character takes damage. | CR 1.9.3. Two unofficial Archazia's Island notes that say otherwise are older. | [319](../plans/319-lorcana-replay-the-review-cases-on-the-v0-8-4-fixes-and-replace-the-tests-that-check-nothing.md) |
| A banish that is replaced ("into your inkwell instead") | It is not a banish. | CR 6.5.4 | [357](../plans/357-lorcana-small-leftovers-of-the-v0-8-5-release-review.md) |
| Several cards go into the inkwell together | Each one counts and triggers on its own. | CR 7.5.2 | [357](../plans/357-lorcana-small-leftovers-of-the-v0-8-5-release-review.md) |
| Cards that leave play together | They see each other leave. King Louie - Jungle VIP can trigger, but does not survive. | CR 7.4.3 | [165](../plans/165-lorcana-king-louie-jungle-vip-triggers-for-itself-when-banished-in-the-same-challenge-set2-012-ruling.md) |
| Leaning Tower of Cheese-a with more than 4 copies | No Ward: exactly 4. | Hyperia City notes | [8](../plans/008-lorcana-leaning-tower-of-cheese-a-gives-ward-at-four-or-more-copies-ruling-says-exactly-four-set14-101.md) |
| Singer and "+N cost to sing songs" | They add up. | CR 8.11.3 | [80](../plans/080-lorcana-the-planner-and-the-song-play-options-ignore-sing-cost-boosts-naveen-s-ukulele-atlantica-concert-hall-record.md) |
| A two-name card ("X & Y") | Each name and the full name match. | CR 5.2.6.1; Hyperia City notes (Merlin's Wand) | [224](../plans/224-lorcana-same-name-effects-compare-raw-names-and-miss-two-name-cards-and-spelling-variants-one-and-only.md), [113](../plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md) |
| A ready Bodyguard when the attacker can challenge ready characters | It must be chosen, if able. | CR 8.3.3 | [54](../plans/054-lorcana-a-ready-bodyguard-is-ignored-when-the-attacker-can-challenge-ready-characters-namaari-morning-mist-and-kin.md) |
| Christopher Robin - Hunny Sage and deck building | Other Hunny characters of any ink are allowed. | CR 1.10.1.3 | [36](../plans/036-lorcana-deck-building-abilities-have-no-engine-model-microbots-any-number-the-glass-slipper-max-2-christopher-robin.md) |
| Conceding during setup | Allowed; that player loses. | CR 2.3.3.4 | [205](../plans/205-lorcana-concede-is-refused-during-the-setup-stages-choose-first-player-mulligan-although-cr-2-3-3-4-allows-conceding-at.md) |

Every question in the Hyperia City release notes was compared with the engine in [113](../plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md).

## 4. Coconut

All answers, with who gave each one, are in [152](../plans/152-coconut-record-the-rulings-for-questions-no-official-source-answers.md). Most come from Ravensburger staff on Discord. Correction to that plan: "the active player wins a tie" is not stated by CR 1.8.4; see section 2.

## 5. Choices of the engine, not card rules

These decide what a player is shown, what a message may contain and how clocks work. No official answer can exist. The owner approved them on 2026-12-25: [330](../plans/330-lorcana-the-owner-s-board-keeps-the-id-of-ink-they-never-saw-and-lasting-effects-keep-the-id-of-a-card-that-went-back.md), [354](../plans/354-lorcana-a-host-clock-that-jumps-far-back-charges-nobody-until-it-catches-up.md), [365](../plans/365-lorcana-the-unused-command-checks-in-security-ts-do-not-do-what-they-say.md), [369](../plans/369-lorcana-a-player-can-choose-ink-they-never-saw-by-its-real-card-id.md), [370](../plans/370-lorcana-the-engine-server-sends-the-full-game-state-to-every-connected-player.md), [372](../plans/372-lorcana-the-server-adapter-accepts-the-real-card-id-of-ink-the-player-never-saw.md), [373](../plans/373-lorcana-a-client-that-knows-only-its-own-view-refuses-a-few-legal-moves.md), [374](../plans/374-lorcana-an-answer-to-a-prompt-can-add-targets-the-prompt-did-not-ask-for.md), [376](../plans/376-lorcana-a-card-sent-along-with-an-opponent-s-discard-tells-whether-it-is-in-their-hand.md), [380](../plans/380-lorcana-a-refused-guess-tells-which-cards-are-on-top-of-your-own-deck.md), [381](../plans/381-lorcana-targets-sent-while-playing-a-character-item-or-location-are-ignored-instead-of-refused.md).

## 6. Still to ask or search on Discord

1. Graveyard of Christmas Future with no card under it.
2. Who wins when two players reach the lore goal in one check.
3. "Pay 2 or less" and a free or sung card.
4. Vaiana and Moana: one name or two?
5. John Smith when an effect chooses several characters.
