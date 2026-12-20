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
**Current version: v0.4.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100% · 25 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [ ] v0.4.0 — 77%
- [x] **#117 Lorcana: game telemetry records lore and ink after each own turn and the turn lore reaches 20** `feature` — 100% ([plan](.roadmap/plans/117-lorcana-game-telemetry-records-lore-and-ink-after-each-own-turn-and-the-turn-lore-reaches-20.md))
- [x] **#118 Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)** `feature` — 100% ([plan](.roadmap/plans/118-lorcana-game-telemetry-records-which-card-removed-which-banish-challenge-forced-discard.md))
- [x] **#119 Lorcana: optional mulligan callback for headless games, and export the opening plan** `feature` — 100% ([plan](.roadmap/plans/119-lorcana-optional-mulligan-callback-for-headless-games-and-export-the-opening-plan.md))
- [x] **#120 Lorcana: export the bot's per-card role tags** `feature` — 100% ([plan](.roadmap/plans/120-lorcana-export-the-bot-s-per-card-role-tags.md))
- [x] **#121 Lorcana: check engine behavior against LorcanaJSON card clarifications** `chore` — 100% ([plan](.roadmap/plans/121-lorcana-check-engine-behavior-against-lorcanajson-card-clarifications.md))
- [ ] **#128 Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints** `feature` — 83% ([plan](.roadmap/plans/128-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#130 Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order** `chore` — 25% (+1 waiting) ([plan](.roadmap/plans/130-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play-rate-order.md))
- [x] **#135 Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)** `bug` — 100% ([plan](.roadmap/plans/135-lorcana-card-text-glitches-with-correct-effects-q3y-dzp-ti0-c7r-rjk-ltk-qi3-www.md))
- [ ] **#136 Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant** `bug` — 0% ([plan](.roadmap/plans/136-lorcana-a-lethal-shift-through-a-play-card-effect-loses-its-own-play-trigger-and-damaged-exerted-play-observers-miss-a.md))
- [x] **#137 Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)** `bug` — 100% ([plan](.roadmap/plans/137-lorcana-under-the-sea-in-any-order-never-lets-the-card-s-owner-order-the-cards-put-on-the-bottom-cr-7-2-3.md))
- [x] **#138 Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)** `bug` — 100% ([plan](.roadmap/plans/138-lorcana-four-card-definitions-drop-a-printed-cost-count-or-condition-cinderella-the-right-one-raya-fierce-protector-chi.md))
- [x] **#139 Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)** `bug` — 100% ([plan](.roadmap/plans/139-lorcana-a-classification-gained-from-a-static-ability-is-ignored-by-other-static-abilities-chief-bogo-calling-the-shots.md))
- [x] **#140 Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"** `bug` — 100% ([plan](.roadmap/plans/140-lorcana-hana-s-inkcaster-uses-a-flat-amount-2-where-the-card-prints-up-to-2.md))
- [ ] **#141 Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)** `bug` — 0% ([plan](.roadmap/plans/141-lorcana-vine-pod-accepts-a-different-name-card-for-its-same-name-choice-and-silently-does-nothing-resolve-returns.md))
- [x] **#142 Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)** `bug` — 100% ([plan](.roadmap/plans/142-lorcana-an-any-number-discard-where-the-actor-is-also-the-chooser-may-skip-the-controller-s-own-prompt-when-played-with.md))
- [x] **#143 Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true** `bug` — 100% ([plan](.roadmap/plans/143-lorcana-spanish-text-of-scar-heartless-hunter-and-kanga-nurturing-mother-still-has-the-old-wording-five-alert-cards.md))
- [x] **#160 Triage app handoff 3: 11 suspected card-rules bugs from another client's community reports, plus a Support-then-removal bot idea** `chore` — 100% ([plan](.roadmap/plans/160-triage-app-handoff-3-11-suspected-card-rules-bugs-from-another-client-s-community-reports-plus-a-support-then-removal.md))
- [x] **#161 Lorcana: Metamorphosis can shift Anna - Soothing Sister from the discard even when no card left a discard this turn (her Shift 0 condition is skipped)** `bug` — 100% ([plan](.roadmap/plans/161-lorcana-metamorphosis-can-shift-anna-soothing-sister-from-the-discard-even-when-no-card-left-a-discard-this-turn-her.md))
- [ ] **#163 Lorcana: Gramma Tala - Storyteller goes from inkwell back to hand when Dr. Facilier - Agent Provocateur's trigger resolves after hers (set1-146 ruling)** `bug` — 0% ([plan](.roadmap/plans/163-lorcana-gramma-tala-storyteller-goes-from-inkwell-back-to-hand-when-dr-facilier-agent-provocateur-s-trigger-resolves.md))
- [x] **#164 Lorcana: Mickey Mouse - Trumpeter's Sound the Call cannot play a character with Shift (set3-182, set9-172 ruling)** `bug` — 100% ([plan](.roadmap/plans/164-lorcana-mickey-mouse-trumpeter-s-sound-the-call-cannot-play-a-character-with-shift-set3-182-set9-172-ruling.md))
- [x] **#165 Lorcana: King Louie - Jungle VIP triggers for itself when banished in the same challenge (set2-012 ruling)** `bug` — 100% ([plan](.roadmap/plans/165-lorcana-king-louie-jungle-vip-triggers-for-itself-when-banished-in-the-same-challenge-set2-012-ruling.md))
- [x] **#166 Lorcana: Madam Mim - Rival of Merlin banishes a character at end of turn after it left play and returned to hand (set2-048 ruling)** `bug` — 100% ([plan](.roadmap/plans/166-lorcana-madam-mim-rival-of-merlin-banishes-a-character-at-end-of-turn-after-it-left-play-and-returned-to-hand-set2-048.md))
- [x] **#167 Lorcana: Lucifer - Cunning Cat "discard 2 cards" with one card in hand discards nothing (set2-085 ruling)** `bug` — 100% ([plan](.roadmap/plans/167-lorcana-lucifer-cunning-cat-discard-2-cards-with-one-card-in-hand-discards-nothing-set2-085-ruling.md))
- [x] **#168 Lorcana: Beast - Selfless Protector redirected damage ignores Resist of the original target (set2-172 ruling)** `bug` — 100% ([plan](.roadmap/plans/168-lorcana-beast-selfless-protector-redirected-damage-ignores-resist-of-the-original-target-set2-172-ruling.md))
- [x] **#169 Lorcana: Lucky - The 15th Puppy lets the player keep fewer revealed cost-2-or-less characters than the card requires (set3-008 ruling)** `bug` — 100% ([plan](.roadmap/plans/169-lorcana-lucky-the-15th-puppy-lets-the-player-keep-fewer-revealed-cost-2-or-less-characters-than-the-card-requires-set3.md))
- [x] **#170 Lorcana: Sheriff of Nottingham - Corrupt Official triggers once for several simultaneous discards (set3-191 ruling)** `bug` — 100% ([plan](.roadmap/plans/170-lorcana-sheriff-of-nottingham-corrupt-official-triggers-once-for-several-simultaneous-discards-set3-191-ruling.md))
- [x] **#171 Lorcana: Teeth and Ambitions skips the second damage when the first is fully prevented; the ruling says it is still dealt (set2-130)** `bug` — 100% ([plan](.roadmap/plans/171-lorcana-teeth-and-ambitions-skips-the-second-damage-when-the-first-is-fully-prevented-the-ruling-says-it-is-still-dealt.md))
- [ ] **#172 Lorcana: activateAbility with targets given cannot pass an amount, so "up to N" activated effects always use N (Hana's Inkcaster, Rapunzel - Sunshine, Miracle Candle)** `bug` — 0% ([plan](.roadmap/plans/172-lorcana-activateability-with-targets-given-cannot-pass-an-amount-so-up-to-n-activated-effects-always-use-n-hana-s.md))
- [ ] **#173 Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically** `bug` — 0% ([plan](.roadmap/plans/173-lorcana-a-name-restricted-play-card-choice-same-name-as-chosen-card-builds-no-picker-so-with-two-different-same-name.md))
- [x] **#174 Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time** `bug` — 100% ([plan](.roadmap/plans/174-lorcana-rapunzel-flynn-rider-unlikely-pair-fresh-start-triggers-once-for-several-character-cards-discarded-at-the-same.md))
- [x] **#175 Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage** `bug` — 100% ([plan](.roadmap/plans/175-lorcana-deal-damage-to-your-character-to-costs-on-scar-heartless-hunter-and-hades-fast-talker-skip-the-second-part-when.md))
- [x] **#176 Lorcana: the caster can skip the owner's ordering prompt for Under the Sea by passing a full ordering when playing the card** `bug` — 100% ([plan](.roadmap/plans/176-lorcana-the-caster-can-skip-the-owner-s-ordering-prompt-for-under-the-sea-by-passing-a-full-ordering-when-playing-the.md))
- [ ] **#177 Lorcana: classifications granted by activated or temporary effects (Detective's Badge, Magical Hunny Staff) are not seen by static abilities that filter on a classification** `bug` — 0% ([plan](.roadmap/plans/177-lorcana-classifications-granted-by-activated-or-temporary-effects-detective-s-badge-magical-hunny-staff-are-not-seen-by.md))
- [ ] **#178 Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's** `bug` — 0% ([plan](.roadmap/plans/178-lorcana-challenge-damage-redirected-to-beast-selfless-protector-uses-beast-s-resist-instead-of-the-original-defender-s.md))

### [ ] v0.5.0 — 4%
- [ ] **#131 Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game** `bug` — 0% ([plan](.roadmap/plans/131-lorcana-an-each-opponent-any-number-discard-never-prompts-the-second-opponent-in-a-3-player-game.md))
- [ ] **#144 Lorcana multiplayer: a player who leaves (concede, deck-out, forfeit, clock) is removed and the game goes on; last player wins** `feature` — 0% ([plan](.roadmap/plans/144-lorcana-multiplayer-a-player-who-leaves-concede-deck-out-forfeit-clock-is-removed-and-the-game-goes-on-last-player-wins.md))
- [ ] **#145 Lorcana multiplayer: "each opponent" effects reach every opponent, and "chosen by an opponent" prompts ask each opponent** `feature` — 0% ([plan](.roadmap/plans/145-lorcana-multiplayer-each-opponent-effects-reach-every-opponent-and-chosen-by-an-opponent-prompts-ask-each-opponent.md))
- [ ] **#146 Lorcana multiplayer: "chosen opponent" offers a real choice of opponent (about 34 cards)** `feature` — 0% ([plan](.roadmap/plans/146-lorcana-multiplayer-chosen-opponent-offers-a-real-choice-of-opponent-about-34-cards.md))
- [ ] **#147 Lorcana multiplayer: opponent conditions and amounts (any / each / sum), "that player" and "their next turn" with N players** `feature` — 0% ([plan](.roadmap/plans/147-lorcana-multiplayer-opponent-conditions-and-amounts-any-each-sum-that-player-and-their-next-turn-with-n-players.md))
- [ ] **#148 Lorcana multiplayer: 3/4-seat bot fuzz in the gates, and a 3-player test for every corrected card** `chore` — 0% ([plan](.roadmap/plans/148-lorcana-multiplayer-3-4-seat-bot-fuzz-in-the-gates-and-a-3-player-test-for-every-corrected-card.md))
- [ ] **#149 Lorcana: the bot ignores the match lore goal (Pack Rush, multiplayer presets) and plans for 20** `bug` — 0% ([plan](.roadmap/plans/149-lorcana-the-bot-ignores-the-match-lore-goal-pack-rush-multiplayer-presets-and-plans-for-20.md))
- [ ] **#150 Lorcana server adapter: N seats, forwarded match rules and N-player clocks (changes what the app imports; needs owner OK)** `feature` — 33% ([plan](.roadmap/plans/150-lorcana-server-adapter-n-seats-forwarded-match-rules-and-n-player-clocks-changes-what-the-app-imports-needs-owner-ok.md))
- [ ] **#151 Lorcana: Pod preset (Core/Infinity decks, 20 lore, 3-4 seats, random first player) and a 4-player bot gate** `feature` — 0% ([plan](.roadmap/plans/151-lorcana-pod-preset-core-infinity-decks-20-lore-3-4-seats-random-first-player-and-a-4-player-bot-gate.md))
- [ ] **#162 Lorcana multiplayer: an "opponents" player restriction reaches only one opponent in a 3-player game (Toulouse - Rough and Tumble)** `bug` — 0% ([plan](.roadmap/plans/162-lorcana-multiplayer-an-opponents-player-restriction-reaches-only-one-opponent-in-a-3-player-game-toulouse-rough-and.md))

### [ ] v0.6.0 — 0%
- [ ] **#152 Coconut: record the rulings for questions no official source answers** `chore` — 0% ([plan](.roadmap/plans/152-coconut-record-the-rulings-for-questions-no-official-source-answers.md))
- [ ] **#153 Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources** `feature` — 0% ([plan](.roadmap/plans/153-lorcana-engine-pieces-for-coconut-once-per-game-lore-amounts-from-the-trigger-subject-other-abilities-trigger-sources.md))
- [ ] **#154 Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text** `feature` — 0% ([plan](.roadmap/plans/154-lorcana-small-effects-for-coconut-ability-cost-reduction-e-on-drying-characters-without-an-ability-strength-vs-each.md))
- [ ] **#155 Lorcana: grant Shift to cards outside play (Mickey Coconut)** `feature` — 0% ([plan](.roadmap/plans/155-lorcana-grant-shift-to-cards-outside-play-mickey-coconut.md))
- [ ] **#156 Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)** `feature` — 0% ([plan](.roadmap/plans/156-lorcana-coconut-source-per-player-outside-the-game-untargetable-never-in-play-removed-when-its-player-leaves.md))
- [ ] **#157 Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist** `feature` — 0% ([plan](.roadmap/plans/157-coconut-card-data-all-31-coconuts-at-their-current-version-with-a-test-each-and-an-update-checklist.md))
- [ ] **#158 Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned** `feature` — 0% ([plan](.roadmap/plans/158-coconut-deck-validation-60-cards-4-of-the-linked-card-otherwise-singleton-up-to-3-inks-including-the-coconut-bend-to-my.md))
- [ ] **#159 Coconut preset (25 lore) and a 4-player Coconut bot gate** `feature` — 0% ([plan](.roadmap/plans/159-coconut-preset-25-lore-and-a-4-player-coconut-bot-gate.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
