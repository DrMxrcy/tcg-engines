# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- (was #129) Lorcana: expose start/end-of-turn trigger kinds and locations as move/quest subjects in the public ability types ([archived plan](.roadmap/archive/129-lorcana-expose-start-end-of-turn-trigger-kinds-and-locations-as-move-quest-subjects-in-the-public-ability-types.md))
- Replay public game logs through the engine to check rules conformance ([notes](.roadmap/notes/2026-12-19-replay-public-game-logs-through-the-engine-as-a-rules-regression-corpus.md))
- Engine-owned session interface for the app: awaiting / view-for-seat / enumerate legal moves / submit / result, so the client stays thin (idea from bjorvack/lorcana-web) ([notes](.roadmap/notes/2026-12-19-engine-owned-session-interface-for-the-app-awaiting-view-for-seat-enumerate-legal-moves-submit-result-so-the-client.md))
- Bot: cap free location moves per character per turn ([notes](.roadmap/notes/2026-12-17-bot-cap-free-location-moves-per-character-per-turn.md))
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v0.3.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100%
- [x] **#124 Lorcana: deck format definitions omit Hyperia City (set 14) and the current Core ban list** `bug` — 100% ([plan](.roadmap/plans/124-lorcana-deck-format-definitions-omit-hyperia-city-set-14-and-the-current-core-ban-list.md))
- [x] **#75 Test the engine paths the app depends on that no suite runs (save/restore 2%, replay 5%, view filter 0%) and the 678 card files without active tests** `chore` — 100% ([plan](.roadmap/plans/075-test-the-engine-paths-the-app-depends-on-that-no-suite-runs-save-restore-2-replay-5-view-filter-0-and-the-678-card.md))
- [x] **#102 Lorcana: no test covers per-player gain-lore replacement or that a blocked player does not consume it; base-0 gain-lore now returns before the replacement runs** `bug` — 100% ([plan](.roadmap/plans/102-lorcana-no-test-covers-per-player-gain-lore-replacement-or-that-a-blocked-player-does-not-consume-it-base-0-gain-lore.md))
- [x] **#103 Lorcana: Hades - Dark Usurper format test uses a stub lookup and the lore-win guard test asserts nothing; public inkwell reveal still logs as a look** `bug` — 100% ([plan](.roadmap/plans/103-lorcana-hades-dark-usurper-format-test-uses-a-stub-lookup-and-the-lore-win-guard-test-asserts-nothing-public-inkwell.md))
- [x] **#104 Lorcana: chosen-by-you/opponent per-player discard tests do not assert each target player was asked** `bug` — 100% ([plan](.roadmap/plans/104-lorcana-chosen-by-you-opponent-per-player-discard-tests-do-not-assert-each-target-player-was-asked.md))
- [x] **#105 Lorcana: planner overflow diagnostics report lower bounds as exact counts; countProduct is unused** `bug` — 100% ([plan](.roadmap/plans/105-lorcana-planner-overflow-diagnostics-report-lower-bounds-as-exact-counts-countproduct-is-unused.md))
- [x] **#106 Lorcana: reveal-window-expiry.ts is committed executable (mode 100755)** `bug` — 100% ([plan](.roadmap/plans/106-lorcana-reveal-window-expiry-ts-is-committed-executable-mode-100755.md))
- [x] **#107 Lorcana: the planner slices target combinations to 16 before ordering, so effects with more than 16 combinations (3 of 6+, 2 of 7+) still never try the rest** `bug` — 100% ([plan](.roadmap/plans/107-lorcana-the-planner-slices-target-combinations-to-16-before-ordering-so-effects-with-more-than-16-combinations-3-of-6-2.md))
- [x] **#108 Lorcana: with 10 or more ready items and the first one unusable, the exert-items cost search hits its 64-check cap and still hides a legal play** `bug` — 100% ([plan](.roadmap/plans/108-lorcana-with-10-or-more-ready-items-and-the-first-one-unusable-the-exert-items-cost-search-hits-its-64-check-cap-and.md))
- [x] **#109 Lorcana: an any-number discard treats selection state already on the input as the first discarder's answer (chosen-player discards, EACH_OPPONENT played with targets: [])** `bug` — 100% ([plan](.roadmap/plans/109-lorcana-an-any-number-discard-treats-selection-state-already-on-the-input-as-the-first-discarder-s-answer-chosen-player.md))
- [x] **#110 Lorcana: reveal windows follow card ids after the card leaves the revealed zone, so a moved card stays identifiable (Mirabel song put on deck, Hades inkwell card returned at random by Ink Geyser)** `bug` — 100% ([plan](.roadmap/plans/110-lorcana-reveal-windows-follow-card-ids-after-the-card-leaves-the-revealed-zone-so-a-moved-card-stays-identifiable.md))
- [x] **#111 Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice** `bug` — 100% ([plan](.roadmap/plans/111-lorcana-win-game-does-not-stop-resolution-and-the-bot-reads-face-down-inkwell-identities-for-the-hades-reveal-choice.md))
- [x] **#112 Lorcana: replays recorded before BUG-95/BUG-100 may diverge because each-player effects now consume RNG and bag order active player first** `bug` — 100% ([plan](.roadmap/plans/112-lorcana-replays-recorded-before-bug-95-bug-100-may-diverge-because-each-player-effects-now-consume-rng-and-bag-order.md))
- [x] **#113 CR 2.3.0: regression tests for the Hyperia City rulings no test covers** `chore` — 100% ([plan](.roadmap/plans/113-cr-2-3-0-regression-tests-for-the-hyperia-city-rulings-no-test-covers.md))
- [x] **#114 Lorcana: bot planner ignores must-quest (Adventurous, CR 8.16)** `bug` — 100% ([plan](.roadmap/plans/114-lorcana-bot-planner-ignores-must-quest-adventurous-cr-8-16.md))
- [x] **#115 Lorcana: enters effects applied after the card is in play (CR 4.3.3, 6.7.9)** `bug` — 100% ([plan](.roadmap/plans/115-lorcana-enters-effects-applied-after-the-card-is-in-play-cr-4-3-3-6-7-9.md))
- [x] **#116 Lorcana: refresh CR rule citations in engine comments and tests to 2.3.0** `chore` — 100% ([plan](.roadmap/plans/116-lorcana-refresh-cr-rule-citations-in-engine-comments-and-tests-to-2-3-0.md))
- [x] **#122 Lorcana: the bot can still loop a character between two different free locations to the action limit (BUG-73 gap)** `bug` — 100% ([plan](.roadmap/plans/122-lorcana-the-bot-can-still-loop-a-character-between-two-different-free-locations-to-the-action-limit-bug-73-gap.md))
- [x] **#123 Promo: Oswald - Unpredictable Rabbit** `feature` — 100% ([plan](.roadmap/plans/123-promo-oswald-unpredictable-rabbit.md))
- [x] **#125 Lorcana: diff engine card text and names against Lorcast and LorcanaJSON** `chore` — 100% ([plan](.roadmap/plans/125-lorcana-diff-engine-card-text-and-names-against-lorcast-and-lorcanajson.md))
- [x] **#126 Cross-check engine rulings against a second independent engine's documented assumptions** `chore` — 100% ([plan](.roadmap/plans/126-cross-check-engine-rulings-against-a-second-independent-engine-s-documented-assumptions.md))
- [x] **#127 Move Hades - Dark Usurper out of folder 015 / set15 before the real Set 15 (Into the Inkdark, 2027-02-12) lands** `chore` — 100% ([plan](.roadmap/plans/127-move-hades-dark-usurper-out-of-folder-015-set15-before-the-real-set-15-into-the-inkdark-2027-02-12-lands.md))
- [x] **#132 Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print** `bug` — 100% ([plan](.roadmap/plans/132-lorcana-maximus-relentless-pursuer-set1-011-has-rush-it-does-not-print.md))
- [x] **#133 Lorcana: five printed-Alert cards have no Alert keyword ability (set10-142, set11-142, set11-180, set12-143, set12-178)** `bug` — 100% ([plan](.roadmap/plans/133-lorcana-five-printed-alert-cards-have-no-alert-keyword-ability-set10-142-set11-142-set11-180-set12-143-set12-178.md))
- [x] **#134 Lorcana: Scar - Heartless Hunter and Kanga - Nurturing Mother may target themselves where the card says "another chosen character" (rules check)** `bug` — 100% ([plan](.roadmap/plans/134-lorcana-scar-heartless-hunter-and-kanga-nurturing-mother-may-target-themselves-where-the-card-says-another-chosen.md))

### [ ] v0.4.0 — 2%
- [ ] **#117 Lorcana: game telemetry records lore and ink after each own turn and the turn lore reaches 20** `feature` — 0% ([plan](.roadmap/plans/117-lorcana-game-telemetry-records-lore-and-ink-after-each-own-turn-and-the-turn-lore-reaches-20.md))
- [ ] **#118 Lorcana: game telemetry records which card removed which (banish, challenge, forced discard)** `feature` — 0% ([plan](.roadmap/plans/118-lorcana-game-telemetry-records-which-card-removed-which-banish-challenge-forced-discard.md))
- [ ] **#119 Lorcana: optional mulligan callback for headless games, and export the opening plan** `feature` — 0% ([plan](.roadmap/plans/119-lorcana-optional-mulligan-callback-for-headless-games-and-export-the-opening-plan.md))
- [ ] **#120 Lorcana: export the bot's per-card role tags** `feature` — 0% ([plan](.roadmap/plans/120-lorcana-export-the-bot-s-per-card-role-tags.md))
- [ ] **#121 Lorcana: check engine behavior against LorcanaJSON card clarifications** `chore` — 0% ([plan](.roadmap/plans/121-lorcana-check-engine-behavior-against-lorcanajson-card-clarifications.md))
- [ ] **#128 Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints** `feature` — 0% ([plan](.roadmap/plans/128-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#130 Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order** `chore` — 25% (+1 waiting) ([plan](.roadmap/plans/130-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play-rate-order.md))
- [ ] **#131 Lorcana: an EACH_OPPONENT any-number discard never prompts the second opponent in a 3-player game** `bug` — 0% ([plan](.roadmap/plans/131-lorcana-an-each-opponent-any-number-discard-never-prompts-the-second-opponent-in-a-3-player-game.md))
- [ ] **#135 Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)** `bug` — 0% ([plan](.roadmap/plans/135-lorcana-card-text-glitches-with-correct-effects-q3y-dzp-ti0-c7r-rjk-ltk-qi3-www.md))
- [ ] **#136 Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant** `bug` — 0% ([plan](.roadmap/plans/136-lorcana-a-lethal-shift-through-a-play-card-effect-loses-its-own-play-trigger-and-damaged-exerted-play-observers-miss-a.md))
- [ ] **#137 Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)** `bug` — 0% ([plan](.roadmap/plans/137-lorcana-under-the-sea-in-any-order-never-lets-the-card-s-owner-order-the-cards-put-on-the-bottom-cr-7-2-3.md))
- [ ] **#138 Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)** `bug` — 0% ([plan](.roadmap/plans/138-lorcana-four-card-definitions-drop-a-printed-cost-count-or-condition-cinderella-the-right-one-raya-fierce-protector-chi.md))
- [ ] **#139 Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)** `bug` — 0% ([plan](.roadmap/plans/139-lorcana-a-classification-gained-from-a-static-ability-is-ignored-by-other-static-abilities-chief-bogo-calling-the-shots.md))
- [ ] **#140 Lorcana: Hana's Inkcaster uses a flat amount 2 where the card prints "up to 2"** `bug` — 0% ([plan](.roadmap/plans/140-lorcana-hana-s-inkcaster-uses-a-flat-amount-2-where-the-card-prints-up-to-2.md))
- [ ] **#141 Lorcana: Vine Pod accepts a different-name card for its same-name choice and silently does nothing (resolve returns success)** `bug` — 0% ([plan](.roadmap/plans/141-lorcana-vine-pod-accepts-a-different-name-card-for-its-same-name-choice-and-silently-does-nothing-resolve-returns.md))
- [ ] **#142 Lorcana: an any-number discard where the actor is also the chooser may skip the controller's own prompt when played with targets: [] (targetSelectionResolved still counts as an answer)** `bug` — 0% ([plan](.roadmap/plans/142-lorcana-an-any-number-discard-where-the-actor-is-also-the-chooser-may-skip-the-controller-s-own-prompt-when-played-with.md))
- [ ] **#143 Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true** `bug` — 0% ([plan](.roadmap/plans/143-lorcana-spanish-text-of-scar-heartless-hunter-and-kanga-nurturing-mother-still-has-the-old-wording-five-alert-cards.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
