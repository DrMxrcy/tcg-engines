# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Rerun the search-bot comparison with the real Dogs deck once the app sends it ([notes](.roadmap/notes/2026-12-22-rerun-the-search-bot-comparison-with-the-real-dogs-deck-once-the-app-sends-it.md))
- Verify ranks 26-50 of the play-rate list once the app sends it ([notes](.roadmap/notes/2026-12-22-verify-ranks-26-50-of-the-play-rate-list-once-the-app-sends-it.md))
- Replay public game logs through the engine to check rules conformance ([notes](.roadmap/notes/2026-12-19-replay-public-game-logs-through-the-engine-as-a-rules-regression-corpus.md))
- Engine-owned session interface for the app: awaiting / view-for-seat / enumerate legal moves / submit / result, so the client stays thin (idea from bjorvack/lorcana-web) ([notes](.roadmap/notes/2026-12-19-engine-owned-session-interface-for-the-app-awaiting-view-for-seat-enumerate-legal-moves-submit-result-so-the-client.md))
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v1.0.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100% · 25 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.4.0 — 100% · 39 items · shipped 2026-12-20 ([history](CHANGELOG.internal.md))

### [x] v0.5.0 — 100% · 28 items · shipped 2026-12-20 ([history](CHANGELOG.internal.md))

### [x] v0.6.0 — 100% · 12 items · shipped 2026-12-22 ([history](CHANGELOG.internal.md))

### [x] v0.7.0 — 100% · 6 items · shipped 2026-12-22 ([history](CHANGELOG.internal.md))

### [x] v0.8.0 — 100% · 7 items · shipped 2026-12-22 ([history](CHANGELOG.internal.md))

### [x] v0.8.1 — 100% · 1 item · shipped 2026-12-22 ([history](CHANGELOG.internal.md))

### [x] v0.8.2 — 100% · 8 items · shipped 2026-12-23 ([history](CHANGELOG.internal.md))

### [x] v0.8.3 — 100% · 28 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [ ] v0.8.4 — 93%
- [x] **#259 Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell** `bug` — 100% ([plan](.roadmap/plans/259-lorcana-public-logs-name-cards-chosen-from-a-hidden-hand-or-facedown-inkwell.md))
- [x] **#260 Lorcana: facedown cards under a character can be identified by every viewer (Boost)** `bug` — 100% ([plan](.roadmap/plans/260-lorcana-facedown-cards-under-a-character-can-be-identified-by-every-viewer-boost.md))
- [x] **#261 Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards** `bug` — 100% ([plan](.roadmap/plans/261-lorcana-water-has-memory-shows-the-deck-s-owner-the-names-of-their-own-top-four-cards.md))
- [x] **#262 Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player** `bug` — 100% ([plan](.roadmap/plans/262-lorcana-charles-muntz-obsessive-explorer-shows-the-looked-at-card-to-every-player.md))
- [x] **#263 Lorcana: the player filters for saves and replays keep every hand and deck** `bug` — 100% ([plan](.roadmap/plans/263-lorcana-the-player-filters-for-saves-and-replays-keep-every-hand-and-deck.md))
- [ ] **#264 Lorcana: 28 skipped card and engine tests and 123 assertions that never run** `bug` — 0% ([plan](.roadmap/plans/264-lorcana-28-skipped-card-and-engine-tests-and-123-assertions-that-never-run.md))
- [ ] **#265 Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)** `bug` — 0% ([plan](.roadmap/plans/265-lorcana-checks-that-cannot-fail-or-never-run-i18n-custom-events-frozen-lockfile.md))
- [x] **#266 Lorcana: declining a chosen player's "you may" drops the later steps of the ability** `bug` — 100% ([plan](.roadmap/plans/266-lorcana-declining-a-chosen-player-s-you-may-drops-the-later-steps-of-the-ability.md))
- [x] **#267 Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)** `bug` — 100% ([plan](.roadmap/plans/267-lorcana-choose-one-offers-modes-that-have-no-legal-target-jasmine-royal-seafarer-little-john-sir-reginald.md))
- [x] **#268 Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)** `bug` — 100% ([plan](.roadmap/plans/268-lorcana-challenges-another-character-also-triggers-on-a-location-minnie-mouse-dazzling-dancer-and-16-more.md))
- [x] **#269 Lorcana: Belle - Mechanic Extraordinaire gets her Shift discount on a normal play** `bug` — 100% ([plan](.roadmap/plans/269-lorcana-belle-mechanic-extraordinaire-gets-her-shift-discount-on-a-normal-play.md))
- [x] **#270 Lorcana: Sudden Scare can target your own character** `bug` — 100% ([plan](.roadmap/plans/270-lorcana-sudden-scare-can-target-your-own-character.md))
- [x] **#271 Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)** `bug` — 100% ([plan](.roadmap/plans/271-lorcana-the-second-half-of-do-a-to-do-b-happens-when-a-cannot-be-done-hades-ruthless-tyrant-and-three-more.md))
- [x] **#272 Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)** `bug` — 100% ([plan](.roadmap/plans/272-lorcana-whenever-you-remove-damage-looks-at-the-turn-or-at-nothing-instead-of-who-removed-it-rapunzel-gifted-artist.md))
- [x] **#273 Lorcana: declining uses up "once during your turn" (Goofy - Set for Adventure, The Bitterwood, Zootopia Police Headquarters, Lenny)** `bug` — 100% ([plan](.roadmap/plans/273-lorcana-declining-uses-up-once-during-your-turn-goofy-set-for-adventure-the-bitterwood-zootopia-police-headquarters.md))
- [x] **#274 Lorcana: Winter Camp - Medical Tent heals a Hero twice instead of once for 4** `bug` — 100% ([plan](.roadmap/plans/274-lorcana-winter-camp-medical-tent-heals-a-hero-twice-instead-of-once-for-4.md))
- [x] **#275 Lorcana: Belle's Favorite Book can banish itself as its own cost** `bug` — 100% ([plan](.roadmap/plans/275-lorcana-belle-s-favorite-book-can-banish-itself-as-its-own-cost.md))
- [x] **#276 Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)** `bug` — 100% ([plan](.roadmap/plans/276-lorcana-five-cards-offer-the-wrong-side-or-type-of-target-promising-lead-daisy-duck-trendy-traveler-ursula-deal-maker.md))
- [x] **#277 Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)** `bug` — 100% ([plan](.roadmap/plans/277-lorcana-another-counts-the-card-itself-nick-wilde-soggy-fox-iago-out-of-reach.md))
- [x] **#278 Lorcana: three smaller card-text mismatches (Zipper, Louis, Sugar Rush Speedway - Starting Line)** `bug` — 100% ([plan](.roadmap/plans/278-lorcana-three-smaller-card-text-mismatches-zipper-louis-sugar-rush-speedway-starting-line.md))
- [x] **#279 Lorcana: "that character" effects still banish or damage a card that already left play (Kuzco - Temperamental Emperor, Merida, Queen of Hearts)** `bug` — 100% ([plan](.roadmap/plans/279-lorcana-that-character-effects-still-banish-or-damage-a-card-that-already-left-play-kuzco-temperamental-emperor-merida.md))
- [x] **#280 Lorcana: abilities with a chosen cost are offered while their card is exerted or drying, or the ink is missing (Hades - Double Dealer, The Queen - Disguised Peddler)** `bug` — 100% ([plan](.roadmap/plans/280-lorcana-abilities-with-a-chosen-cost-are-offered-while-their-card-is-exerted-or-drying-or-the-ink-is-missing-hades.md))
- [x] **#281 Lorcana: undo on the server path reverts only the automatic trigger, not the move** `bug` — 100% ([plan](.roadmap/plans/281-lorcana-undo-on-the-server-path-reverts-only-the-automatic-trigger-not-the-move.md))
- [x] **#282 Lorcana: MegaBot can be chosen as its own target** `bug` — 100% ([plan](.roadmap/plans/282-lorcana-megabot-can-be-chosen-as-its-own-target.md))
- [x] **#283 Lorcana: undo after Merlin's Cottage or Roz - Always Watching has shown a top card** `bug` — 100% ([plan](.roadmap/plans/283-lorcana-undo-after-merlin-s-cottage-or-roz-always-watching-has-shown-a-top-card.md))
- [x] **#284 Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)** `bug` — 100% ([plan](.roadmap/plans/284-lorcana-a-player-is-sent-their-own-hidden-cards-through-g-and-prompts-the-fates-only-one-eye-one-jump-ahead-boost.md))
- [x] **#285 Lorcana: the projected board gives every viewer the real ids of facedown ink** `bug` — 100% ([plan](.roadmap/plans/285-lorcana-the-projected-board-gives-every-viewer-the-real-ids-of-facedown-ink.md))
- [x] **#286 Lorcana: a player who leaves a 3 or 4 player game shows their hand, deck and inkwell** `bug` — 100% ([plan](.roadmap/plans/286-lorcana-a-player-who-leaves-a-3-or-4-player-game-shows-their-hand-deck-and-inkwell.md))
- [x] **#287 Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long** `bug` — 100% ([plan](.roadmap/plans/287-lorcana-some-viewers-miss-a-public-reveal-and-a-private-look-at-the-inkwell-lasts-too-long.md))

### [ ] v0.8.5 — 0%
- [ ] **#288 Lorcana: a "you may" look at the deck accepts an answer sent before the cards are shown (Priscilla - Efficient Clerk, Cinderella - Unintentional Icon)** `bug` — 0% ([plan](.roadmap/plans/288-lorcana-a-you-may-look-at-the-deck-accepts-an-answer-sent-before-the-cards-are-shown-priscilla-efficient-clerk.md))
- [ ] **#289 Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)** `bug` — 0% ([plan](.roadmap/plans/289-lorcana-quest-with-all-lets-a-second-character-quest-without-paying-its-ink-rc-remote-controlled-car.md))
- [ ] **#290 Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order** `bug` — 0% ([plan](.roadmap/plans/290-lorcana-an-opponent-who-has-to-choose-can-resolve-a-trigger-before-its-controller-picks-the-order.md))
- [ ] **#291 Lorcana: a finished game can be undone after a concede or a winning quest** `bug` — 0% ([plan](.roadmap/plans/291-lorcana-a-finished-game-can-be-undone-after-a-concede-or-a-winning-quest.md))
- [ ] **#292 Lorcana: a shuffle can be undone** `bug` — 0% ([plan](.roadmap/plans/292-lorcana-a-shuffle-can-be-undone.md))
- [ ] **#293 Lorcana: keeping the whole hand as the last mulligan can be undone after turn 1 has started** `bug` — 0% ([plan](.roadmap/plans/293-lorcana-keeping-the-whole-hand-as-the-last-mulligan-can-be-undone-after-turn-1-has-started.md))
- [ ] **#294 Lorcana: a required target can be left out when another part of the effect is filled** `bug` — 0% ([plan](.roadmap/plans/294-lorcana-a-required-target-can-be-left-out-when-another-part-of-the-effect-is-filled.md))
- [ ] **#295 Lorcana: the check on which card an effect may play can be skipped** `bug` — 0% ([plan](.roadmap/plans/295-lorcana-the-check-on-which-card-an-effect-may-play-can-be-skipped.md))
- [ ] **#296 Lorcana: an activated ability accepts a choose-one mode that does not exist** `bug` — 0% ([plan](.roadmap/plans/296-lorcana-an-activated-ability-accepts-a-choose-one-mode-that-does-not-exist.md))
- [ ] **#297 Lorcana: targets are accepted unchecked when a prompt has no legal card** `bug` — 0% ([plan](.roadmap/plans/297-lorcana-targets-are-accepted-unchecked-when-a-prompt-has-no-legal-card.md))
- [ ] **#298 Lorcana: a looked-at or revealed card can still be located after it moves or the deck is shuffled** `bug` — 0% ([plan](.roadmap/plans/298-lorcana-a-looked-at-or-revealed-card-can-still-be-located-after-it-moves-or-the-deck-is-shuffled.md))
- [ ] **#299 Lorcana: a "next turn" effect ends the same effect that is active this turn** `bug` — 0% ([plan](.roadmap/plans/299-lorcana-a-next-turn-effect-ends-the-same-effect-that-is-active-this-turn.md))
- [ ] **#300 Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent** `bug` — 0% ([plan](.roadmap/plans/300-lorcana-in-a-3-or-4-player-game-the-supercharge-choice-goes-to-the-wrong-opponent.md))
- [ ] **#301 Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered** `bug` — 0% ([plan](.roadmap/plans/301-lorcana-sisu-uniting-dragon-finishes-before-her-repeat-is-answered.md))
- [ ] **#302 Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true** `bug` — 0% ([plan](.roadmap/plans/302-lorcana-a-strength-bonus-stays-after-its-while-this-has-n-strength-condition-stops-being-true.md))
- [ ] **#303 Lorcana: a Bodyguard this attacker cannot challenge still protects the others** `bug` — 0% ([plan](.roadmap/plans/303-lorcana-a-bodyguard-this-attacker-cannot-challenge-still-protects-the-others.md))
- [ ] **#304 Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character** `bug` — 0% ([plan](.roadmap/plans/304-lorcana-john-smith-undaunted-protector-blocks-choosing-him-together-with-another-character.md))
- [ ] **#305 Lorcana: Merlin's Wand discounts every card when no name was chosen** `bug` — 0% ([plan](.roadmap/plans/305-lorcana-merlin-s-wand-discounts-every-card-when-no-name-was-chosen.md))
- [ ] **#306 Lorcana: Maleficent & Diablo - Evil Incarnate is not offered her ink Shift with fewer than five characters in the discard** `bug` — 0% ([plan](.roadmap/plans/306-lorcana-maleficent-diablo-evil-incarnate-is-not-offered-her-ink-shift-with-fewer-than-five-characters-in-the-discard.md))
- [ ] **#307 Lorcana: "for each" repeats keep the first target when the target is written another way** `bug` — 0% ([plan](.roadmap/plans/307-lorcana-for-each-repeats-keep-the-first-target-when-the-target-is-written-another-way.md))
- [ ] **#308 Lorcana: a discard mode is offered when no card fits its filter** `bug` — 0% ([plan](.roadmap/plans/308-lorcana-a-discard-mode-is-offered-when-no-card-fits-its-filter.md))
- [ ] **#309 Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)** `bug` — 0% ([plan](.roadmap/plans/309-lorcana-cards-put-under-mickey-mouse-bob-cratchit-from-the-discard-may-not-count-as-leaving-it-kristoff-icy-explorer.md))
- [ ] **#310 Lorcana: one card may pay two exert costs of the same ability** `bug` — 0% ([plan](.roadmap/plans/310-lorcana-one-card-may-pay-two-exert-costs-of-the-same-ability.md))
- [ ] **#311 Lorcana: the bot reads its real deck before a look at the top cards** `bug` — 0% ([plan](.roadmap/plans/311-lorcana-the-bot-reads-its-real-deck-before-a-look-at-the-top-cards.md))
- [ ] **#312 Lorcana: the bot never shifts onto an exerted or drying character, or onto an item** `bug` — 0% ([plan](.roadmap/plans/312-lorcana-the-bot-never-shifts-onto-an-exerted-or-drying-character-or-onto-an-item.md))
- [ ] **#313 Lorcana: the deck-aware bot can play a card before a quest that wins the game** `bug` — 0% ([plan](.roadmap/plans/313-lorcana-the-deck-aware-bot-can-play-a-card-before-a-quest-that-wins-the-game.md))
- [ ] **#314 Lorcana: skipping a stalling player clears the game log and restarts event numbers** `bug` — 0% ([plan](.roadmap/plans/314-lorcana-skipping-a-stalling-player-clears-the-game-log-and-restarts-event-numbers.md))
- [ ] **#315 Lorcana: a clock that runs backwards gives a player extra time** `bug` — 0% ([plan](.roadmap/plans/315-lorcana-a-clock-that-runs-backwards-gives-a-player-extra-time.md))
- [ ] **#316 Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes** `bug` — 0% ([plan](.roadmap/plans/316-lorcana-a-deck-entry-or-player-named-like-a-built-in-tostring-is-read-as-a-card-or-crashes.md))
- [ ] **#317 Lorcana: a private value inside another private value reaches a player who may not see it** `bug` — 0% ([plan](.roadmap/plans/317-lorcana-a-private-value-inside-another-private-value-reaches-a-player-who-may-not-see-it.md))
- [ ] **#318 Lorcana: the state prepared for logging still holds every hand and deck** `bug` — 0% ([plan](.roadmap/plans/318-lorcana-the-state-prepared-for-logging-still-holds-every-hand-and-deck.md))
- [ ] **#319 Lorcana: replay the review cases on the v0.8.4 fixes and replace the tests that check nothing** `chore` — 0% ([plan](.roadmap/plans/319-lorcana-replay-the-review-cases-on-the-v0-8-4-fixes-and-replace-the-tests-that-check-nothing.md))

### [ ] v0.8.6 — 0%
- [ ] **#320 Shared: a crafted replay file can use up all memory on import** `bug` — 0% ([plan](.roadmap/plans/320-shared-a-crafted-replay-file-can-use-up-all-memory-on-import.md))
- [ ] **#321 Shared: deck text with a very long line or millions of blank lines is slow to read** `bug` — 0% ([plan](.roadmap/plans/321-shared-deck-text-with-a-very-long-line-or-millions-of-blank-lines-is-slow-to-read.md))
- [ ] **#322 Shared: a replay step with a bad list position breaks playback** `bug` — 0% ([plan](.roadmap/plans/322-shared-a-replay-step-with-a-bad-list-position-breaks-playback.md))
- [ ] **#323 Shared: after one failed refresh the game connection can drop for good** `bug` — 0% ([plan](.roadmap/plans/323-shared-after-one-failed-refresh-the-game-connection-can-drop-for-good.md))
- [ ] **#324 Shared: one storage error hides the saved replays until the page is reloaded** `bug` — 0% ([plan](.roadmap/plans/324-shared-one-storage-error-hides-the-saved-replays-until-the-page-is-reloaded.md))
- [ ] **#325 Lorcana: measure the speed and small-gap findings of the review and file only the proven ones** `chore` — 0% ([plan](.roadmap/plans/325-lorcana-measure-the-speed-and-small-gap-findings-of-the-review-and-file-only-the-proven-ones.md))

### [ ] v0.9.0 — 0%
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
