# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Browser build of the engine for simulations in a web worker ([notes](.roadmap/notes/2026-12-30-browser-build-of-the-engine-for-simulations-in-a-web-worker.md))
- Prove with random games that listed moves and accepted moves are the same ([notes](.roadmap/notes/2026-12-30-prove-with-random-games-that-listed-moves-and-accepted-moves-are-the-same.md))
- Bot: learn beginner and expert choices from real game logs ([notes](.roadmap/notes/2026-12-30-bot-learn-beginner-and-expert-choices-from-real-game-logs.md))
- Bot: keep songs with their singers and combo partners when it inks, discards or mulligans ([notes](.roadmap/notes/2026-12-30-bot-keep-songs-with-their-singers-and-combo-partners-when-it-inks-discards-or-mulligans.md))
- Lorcana: the bot weighs what a card is worth when it chooses a discard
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

### [x] v0.8.5 — 100% · 45 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [x] v0.8.6 — 100% · 17 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [x] v0.8.7 — 100% · 12 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [x] v0.8.8 — 100% · 2 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [x] v0.8.9 — 100% · 5 items · shipped 2026-12-25 ([history](CHANGELOG.internal.md))

### [x] v0.8.10 — 100% · 9 items · shipped 2026-12-25 ([history](CHANGELOG.internal.md))

### [ ] v0.8.11 — 98%
- [x] **#386 Lorcana: the bot takes seconds to list its moves on a very crowded board** `bug` — 100% ([plan](.roadmap/plans/386-lorcana-the-bot-takes-seconds-to-list-its-moves-on-a-very-crowded-board.md))
- [x] **#387 Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced** `bug` — 100% ([plan](.roadmap/plans/387-lorcana-hades-ruthless-tyrant-still-draws-when-the-damage-is-prevented-or-replaced.md))
- [x] **#388 Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)** `bug` — 100% ([plan](.roadmap/plans/388-lorcana-a-hit-that-resist-lowers-to-0-uses-up-a-damage-shield-lilo-bundled-up.md))
- [x] **#389 Lorcana: damage that Resist lowers to 0 does not count as dealt for Merida - Formidable Archer** `bug` — 100% ([plan](.roadmap/plans/389-lorcana-damage-that-resist-lowers-to-0-does-not-count-as-dealt-for-merida-formidable-archer.md))
- [x] **#390 Lorcana: moved damage may leave John Smith out as the source** `bug` — 100% ([plan](.roadmap/plans/390-lorcana-moved-damage-may-leave-john-smith-out-as-the-source.md))
- [ ] **#391 Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played** `bug` — 75% ([plan](.roadmap/plans/391-lorcana-kristoff-s-lute-leaves-the-card-on-the-deck-when-it-cannot-be-played.md))
- [x] **#392 Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters** `bug` — 100% ([plan](.roadmap/plans/392-lorcana-do-you-want-to-build-a-snowman-refuses-no-with-no-characters.md))
- [x] **#393 Lorcana: Vaiana (P2-026) does not count as Moana** `bug` — 100% ([plan](.roadmap/plans/393-lorcana-vaiana-p2-026-does-not-count-as-moana.md))
- [x] **#394 Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined** `bug` — 100% ([plan](.roadmap/plans/394-lorcana-merida-wisp-conjurer-draws-from-the-horned-king-when-declined.md))
- [x] **#395 Lorcana: a timed keyword outlasts the same keyword from a static ability** `bug` — 100% ([plan](.roadmap/plans/395-lorcana-a-timed-keyword-outlasts-the-same-keyword-from-a-static-ability.md))
- [x] **#396 Lorcana: Retro Evolution Device forces you to play a character from hand** `bug` — 100% ([plan](.roadmap/plans/396-lorcana-retro-evolution-device-forces-you-to-play-a-character-from-hand.md))
- [x] **#397 Lorcana: a deck with one copy of The Glass Slipper passes validation** `bug` — 100% ([plan](.roadmap/plans/397-lorcana-a-deck-with-one-copy-of-the-glass-slipper-passes-validation.md))
- [x] **#398 Lorcana: Retro Evolution Device plays nothing when the banish is replaced** `bug` — 100% ([plan](.roadmap/plans/398-lorcana-retro-evolution-device-plays-nothing-when-the-banish-is-replaced.md))
- [x] **#399 Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain** `bug` — 100% ([plan](.roadmap/plans/399-lorcana-baymax-amped-up-replaces-every-drop-of-a-multi-drop-gain.md))
- [x] **#407 Lorcana: a look at the top cards locks the game when the deck has fewer cards than must go to your hand** `bug` — 100% ([plan](.roadmap/plans/407-lorcana-a-look-at-the-top-cards-locks-the-game-when-the-deck-has-fewer-cards-than-must-go-to-your-hand.md))

### [ ] v0.9.0 — 0%
- [ ] **#400 Bot match runner: paired games between two bots with a win rate, its error and an early stop** `chore` — 0% ([plan](.roadmap/plans/400-bot-match-runner-paired-games-between-two-bots-with-a-win-rate-its-error-and-an-early-stop.md))
- [ ] **#401 Lorcana: the bot plays its cards before it inks, so it misses the dearer card one more ink would pay for** `bug` — 0% ([plan](.roadmap/plans/401-lorcana-the-bot-plays-its-cards-before-it-inks-so-it-misses-the-dearer-card-one-more-ink-would-pay-for.md))
- [ ] **#402 Lorcana: bot strategies labelled public plan with the opponent's full decklist** `bug` — 0% ([plan](.roadmap/plans/402-lorcana-bot-strategies-labelled-public-plan-with-the-opponent-s-full-decklist.md))
- [ ] **#403 Lorcana: the bot counts a Shift at the full price of the card and ranks it after every plain play** `bug` — 0% ([plan](.roadmap/plans/403-lorcana-the-bot-counts-a-shift-at-the-full-price-of-the-card-and-ranks-it-after-every-plain-play.md))
- [ ] **#404 Bot: take a challenge that costs nothing before questing** `feature` — 0% ([plan](.roadmap/plans/404-bot-take-a-challenge-that-costs-nothing-before-questing.md))
- [ ] **#405 Bot: human-like mistakes, more likely when moves are close and never on an obvious win** `feature` — 0% ([plan](.roadmap/plans/405-bot-human-like-mistakes-more-likely-when-moves-are-close-and-never-on-an-obvious-win.md))
- [ ] **#406 Bot: an Expert level that looks ahead to the end of the turn, only if it beats the improved bot** `feature` — 0% ([plan](.roadmap/plans/406-bot-an-expert-level-that-looks-ahead-to-the-end-of-the-turn-only-if-it-beats-the-improved-bot.md))
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
