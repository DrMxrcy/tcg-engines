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

### [x] v0.8.4 — 100% · 37 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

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
- [ ] **#328 Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)** `bug` — 0% ([plan](.roadmap/plans/328-lorcana-11-simulator-tests-fail-and-nobody-runs-the-simulator-suite-animation-packets-lady-mulan-the-mob-song.md))
- [ ] **#330 Lorcana: the owner's board keeps the id of ink they never saw, and lasting effects keep the id of a card that went back to a hidden hand** `bug` — 0% ([plan](.roadmap/plans/330-lorcana-the-owner-s-board-keeps-the-id-of-ink-they-never-saw-and-lasting-effects-keep-the-id-of-a-card-that-went-back.md))
- [ ] **#336 Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)** `bug` — 0% ([plan](.roadmap/plans/336-lorcana-hades-ruthless-tyrant-and-scar-heartless-hunter-draw-when-the-damage-they-deal-is-prevented-needs-a-ruling.md))
- [ ] **#337 Lorcana: a player replay that starts mid-game may leave out the top card shown by Merlin's Cottage** `bug` — 0% ([plan](.roadmap/plans/337-lorcana-a-player-replay-that-starts-mid-game-may-leave-out-the-top-card-shown-by-merlin-s-cottage.md))
- [ ] **#338 Lorcana: Graveyard of Christmas Future banishes itself with no card under it (needs a ruling)** `bug` — 0% ([plan](.roadmap/plans/338-lorcana-graveyard-of-christmas-future-banishes-itself-with-no-card-under-it-needs-a-ruling.md))
- [ ] **#339 Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches** `bug` — 0% ([plan](.roadmap/plans/339-lorcana-the-bot-never-accepts-antonio-madrigal-s-deck-search-and-the-one-step-answer-fails-when-only-one-card-matches.md))
- [ ] **#340 Lorcana: the test client reports success when a move fails while it executes** `bug` — 0% ([plan](.roadmap/plans/340-lorcana-the-test-client-reports-success-when-a-move-fails-while-it-executes.md))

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
