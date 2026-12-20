# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Bot: play Support onto a "deal damage equal to strength" remover before using it, so the removal becomes lethal (app handoff 3 item 12; fits FEAT-128 ISMCTS or a planner combo check)
- (was #129) Lorcana: expose start/end-of-turn trigger kinds and locations as move/quest subjects in the public ability types ([archived plan](.roadmap/archive/129-lorcana-expose-start-end-of-turn-trigger-kinds-and-locations-as-move-quest-subjects-in-the-public-ability-types.md))
- Replay public game logs through the engine to check rules conformance ([notes](.roadmap/notes/2026-12-19-replay-public-game-logs-through-the-engine-as-a-rules-regression-corpus.md))
- Engine-owned session interface for the app: awaiting / view-for-seat / enumerate legal moves / submit / result, so the client stays thin (idea from bjorvack/lorcana-web) ([notes](.roadmap/notes/2026-12-19-engine-owned-session-interface-for-the-app-awaiting-view-for-seat-enumerate-legal-moves-submit-result-so-the-client.md))
- Bot: cap free location moves per character per turn ([notes](.roadmap/notes/2026-12-17-bot-cap-free-location-moves-per-character-per-turn.md))
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v0.5.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100% · 25 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.4.0 — 100% · 39 items · shipped 2026-12-20 ([history](CHANGELOG.internal.md))

### [x] v0.5.0 — 100%
- [x] **#131 Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game** `bug` — 100% ([plan](.roadmap/plans/131-lorcana-an-each-opponent-any-number-discard-never-prompts-the-second-opponent-in-a-3-player-game.md))
- [x] **#144 Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins** `feature` — 100% ([plan](.roadmap/plans/144-lorcana-multiplayer-a-player-who-leaves-concede-deck-out-forfeit-clock-is-removed-and-the-game-goes-on-last-player-wins.md))
- [x] **#145 Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent** `feature` — 100% ([plan](.roadmap/plans/145-lorcana-multiplayer-each-opponent-effects-reach-every-opponent-and-chosen-by-an-opponent-prompts-ask-each-opponent.md))
- [x] **#146 Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)** `feature` — 100% ([plan](.roadmap/plans/146-lorcana-multiplayer-chosen-opponent-offers-a-real-choice-of-opponent-about-34-cards.md))
- [x] **#147 Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players** `feature` — 100% ([plan](.roadmap/plans/147-lorcana-multiplayer-opponent-conditions-and-amounts-any-each-sum-that-player-and-their-next-turn-with-n-players.md))
- [x] **#148 Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card** `chore` — 100% ([plan](.roadmap/plans/148-lorcana-multiplayer-3-4-seat-bot-fuzz-in-the-gates-and-a-3-player-test-for-every-corrected-card.md))
- [x] **#149 Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20** `bug` — 100% ([plan](.roadmap/plans/149-lorcana-the-bot-ignores-the-match-lore-goal-pack-rush-multiplayer-presets-and-plans-for-20.md))
- [x] **#150 Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)** `feature` — 100% ([plan](.roadmap/plans/150-lorcana-server-adapter-n-seats-forwarded-match-rules-and-n-player-clocks-changes-what-the-app-imports-needs-owner-ok.md))
- [x] **#151 Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate** `feature` — 100% ([plan](.roadmap/plans/151-lorcana-pod-preset-core-infinity-decks-20-lore-3-4-seats-random-first-player-and-a-4-player-bot-gate.md))
- [x] **#162 Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)** `bug` — 100% ([plan](.roadmap/plans/162-lorcana-multiplayer-an-opponents-player-restriction-reaches-only-one-opponent-in-a-3-player-game-toulouse-rough-and.md))
- [x] **#186 Lorcana: damage redirected to Beast - Selfless Protector checks damage restrictions on different cards in challenges and effects** `bug` — 100% ([plan](.roadmap/plans/186-lorcana-damage-redirected-to-beast-selfless-protector-checks-damage-restrictions-on-different-cards-in-challenges-and.md))
- [x] **#188 Lorcana: zonesAtTrigger is recorded when the trigger is enqueued, so a lethal Shift entrant's own this-card/trigger-source effect still finds it in the discard** `bug` — 100% ([plan](.roadmap/plans/188-lorcana-zonesattrigger-is-recorded-when-the-trigger-is-enqueued-so-a-lethal-shift-entrant-s-own-this-card-trigger.md))
- [x] **#189 Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)** `bug` — 100% ([plan](.roadmap/plans/189-lorcana-scry-play-destination-emits-the-play-event-without-triggercandidates-so-a-lethal-entrant-loses-its-own-play.md))
- [x] **#190 Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role** `bug` — 100% ([plan](.roadmap/plans/190-lorcana-filtermatchview-core-runtime-view-filter-ts-used-by-playerview-returns-g-unfiltered-including-the-bag-pending.md))
- [x] **#191 Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)** `bug` — 100% ([plan](.roadmap/plans/191-lorcana-characters-played-through-a-scry-play-destination-skip-enters-with-damage-printed-and-from-other-cards-such-as.md))
- [x] **#192 Lorcana: characters put into play by search-deck or return-from-discard "play" destinations skip entry damage, the lethal-damage check and the play event** `bug` — 100% ([plan](.roadmap/plans/192-lorcana-characters-put-into-play-by-search-deck-or-return-from-discard-play-destinations-skip-entry-damage-the-lethal.md))
- [x] **#193 Lorcana: concede trusts the playerId argument, so a player can concede on another player's behalf (wins a 2-player game; removes a player in 3-4 seats)** `bug` — 100% ([plan](.roadmap/plans/193-lorcana-concede-trusts-the-playerid-argument-so-a-player-can-concede-on-another-player-s-behalf-wins-a-2-player-game.md))
- [x] **#194 Lorcana multiplayer: when a leaving player was making a mandatory choice for another player's effect, the rest of that effect is dropped** `bug` — 100% ([plan](.roadmap/plans/194-lorcana-multiplayer-when-a-leaving-player-was-making-a-mandatory-choice-for-another-player-s-effect-the-rest-of-that.md))
- [x] **#195 Lorcana: manual debug moves (manualSetLore, manualSetInkDrops, manualShuffleDeck and the other manual* moves) are valid in main game for any player, with no server-only flag or actor check** `bug` — 100% ([plan](.roadmap/plans/195-lorcana-manual-debug-moves-manualsetlore-manualsetinkdrops-manualshuffledeck-and-the-other-manual-moves-are-valid-in.md))
- [x] **#196 Lorcana: Eeyore - In the Way and Ursula's Plan encode "their next turn" as until-start-of-next-turn, so in 3+ players every opponent's restriction lasts until the controller's next turn** `bug` — 100% ([plan](.roadmap/plans/196-lorcana-eeyore-in-the-way-and-ursula-s-plan-encode-their-next-turn-as-until-start-of-next-turn-so-in-3-players-every.md))
- [x] **#197 Lorcana multiplayer: a card id passed to the chosen-opponent prompt is accepted without progress, so bots loop on Do You Want to Build A Snowman? until the action limit** `bug` — 100% ([plan](.roadmap/plans/197-lorcana-multiplayer-a-card-id-passed-to-the-chosen-opponent-prompt-is-accepted-without-progress-so-bots-loop-on-do-you.md))
- [x] **#198 Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats** `bug` — 100% ([plan](.roadmap/plans/198-lorcana-multiplayer-mulligan-order-runs-from-seat-1-instead-of-clockwise-from-the-chosen-starting-player-with-3-4-seats.md))
- [x] **#199 Lorcana multiplayer: a clock or disconnect forfeit through the server adapter ends the whole 3-4 player match instead of removing the forfeiting player** `bug` — 100% ([plan](.roadmap/plans/199-lorcana-multiplayer-a-clock-or-disconnect-forfeit-through-the-server-adapter-ends-the-whole-3-4-player-match-instead-of.md))
- [x] **#200 Lorcana multiplayer: after a player leaves, single-opponent and chosen-player targets can still pick the removed player** `bug` — 100% ([plan](.roadmap/plans/200-lorcana-multiplayer-after-a-player-leaves-single-opponent-and-chosen-player-targets-can-still-pick-the-removed-player.md))
- [x] **#201 Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats** `bug` — 100% ([plan](.roadmap/plans/201-lorcana-multiplayer-their-next-turn-replacement-effects-use-two-player-turn-arithmetic-with-3-4-seats.md))
- [x] **#202 Lorcana multiplayer: "during your turn" / "during an opponent's turn" trigger restrictions and end-of-turn delayed triggers track the wrong player after a removed seat is skipped** `bug` — 100% ([plan](.roadmap/plans/202-lorcana-multiplayer-during-your-turn-during-an-opponent-s-turn-trigger-restrictions-and-end-of-turn-delayed-triggers.md))
- [x] **#203 Lorcana multiplayer: a player who leaves during choose-first-player or mulligan corrupts setup or wedges the game** `bug` — 100% ([plan](.roadmap/plans/203-lorcana-multiplayer-a-player-who-leaves-during-choose-first-player-or-mulligan-corrupts-setup-or-wedges-the-game.md))
- [x] **#204 Lorcana multiplayer: the engine's own clock expiry (handleReserveExpiry / handleWindowExpiry) ends a 3-4 player match instead of removing the timed-out player** `bug` — 100% ([plan](.roadmap/plans/204-lorcana-multiplayer-the-engine-s-own-clock-expiry-handlereserveexpiry-handlewindowexpiry-ends-a-3-4-player-match.md))

### [ ] v0.6.0 — 0%
- [ ] **#152 Coconut: record the rulings for questions no official source answers** `chore` — 0% ([plan](.roadmap/plans/152-coconut-record-the-rulings-for-questions-no-official-source-answers.md))
- [ ] **#153 Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources** `feature` — 0% ([plan](.roadmap/plans/153-lorcana-engine-pieces-for-coconut-once-per-game-lore-amounts-from-the-trigger-subject-other-abilities-trigger-sources.md))
- [ ] **#154 Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text** `feature` — 0% ([plan](.roadmap/plans/154-lorcana-small-effects-for-coconut-ability-cost-reduction-e-on-drying-characters-without-an-ability-strength-vs-each.md))
- [ ] **#155 Lorcana: grant Shift to cards outside play (Mickey Coconut)** `feature` — 0% ([plan](.roadmap/plans/155-lorcana-grant-shift-to-cards-outside-play-mickey-coconut.md))
- [ ] **#156 Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)** `feature` — 0% ([plan](.roadmap/plans/156-lorcana-coconut-source-per-player-outside-the-game-untargetable-never-in-play-removed-when-its-player-leaves.md))
- [ ] **#157 Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist** `feature` — 0% ([plan](.roadmap/plans/157-coconut-card-data-all-31-coconuts-at-their-current-version-with-a-test-each-and-an-update-checklist.md))
- [ ] **#158 Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned** `feature` — 0% ([plan](.roadmap/plans/158-coconut-deck-validation-60-cards-4-of-the-linked-card-otherwise-singleton-up-to-3-inks-including-the-coconut-bend-to-my.md))
- [ ] **#159 Coconut preset (25 lore) and a 4-player Coconut bot gate** `feature` — 0% ([plan](.roadmap/plans/159-coconut-preset-25-lore-and-a-4-player-coconut-bot-gate.md))
- [ ] **#205 Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup** `bug` — 0% ([plan](.roadmap/plans/205-lorcana-concede-is-refused-during-the-setup-stages-choose-first-player-mulligan-although-cr-2-3-3-4-allows-conceding-at.md))

### [ ] v0.7.0 — 0%
- [ ] **#183 Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps** `feature` — 0% ([plan](.roadmap/plans/183-follow-up-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#184 Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/184-follow-up-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play.md))
- [ ] **#187 Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots** `bug` — 0% ([plan](.roadmap/plans/187-lorcana-ismcts-determinization-leaves-a-stale-cardindex-entry-when-the-unseen-pool-is-larger-than-its-slots.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
