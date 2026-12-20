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
**Current version: v0.4.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100% · 25 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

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
