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

### [x] v0.8.11 — 100% · 15 items · shipped 2026-12-31 ([history](CHANGELOG.internal.md))

### [ ] v0.8.12 — 80%
- [x] **#408 Lorcana: a Merlin - Squirrel put into the deck is still named as the source of his trigger** `bug` — 100% ([plan](.roadmap/plans/408-lorcana-a-merlin-squirrel-put-into-the-deck-is-still-named-as-the-source-of-his-trigger.md))
- [x] **#409 Lorcana: a character shifted by an effect ignores the choice to enter exerted** `bug` — 100% ([plan](.roadmap/plans/409-lorcana-a-character-shifted-by-an-effect-ignores-the-choice-to-enter-exerted.md))
- [x] **#410 Lorcana: a revealed character is played without the question to enter exerted** `bug` — 100% ([plan](.roadmap/plans/410-lorcana-a-revealed-character-is-played-without-the-question-to-enter-exerted.md))
- [ ] **#411 Lorcana: the challenge preview shows damage on the defender that Beast takes** `bug` — 0% ([plan](.roadmap/plans/411-lorcana-the-challenge-preview-shows-damage-on-the-defender-that-beast-takes.md))
- [x] **#412 Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data** `chore` — 100% ([plan](.roadmap/plans/412-rebase-ink-app-and-ink-roadmap-onto-the-upstream-history-reset-6470c6fc2-without-the-player-report-data.md))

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
- [ ] **#413 Take the upstream public sync 2026-W53 (upstream PR 250) into ink/app after it merges** `chore` — 0% ([plan](.roadmap/plans/413-take-the-upstream-public-sync-2026-w53-upstream-pr-250-into-ink-app-after-it-merges.md))
- [ ] **#414 Offer our Lorcana fixes upstream again from the new history (PRs 236 and 237 were closed by the reset)** `chore` — 0% ([plan](.roadmap/plans/414-offer-our-lorcana-fixes-upstream-again-from-the-new-history-prs-236-and-237-were-closed-by-the-reset.md))
- [ ] **#415 Follow-up: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/415-follow-up-rebase-ink-app-and-ink-roadmap-onto-the-upstream-history-reset-6470c6fc2-without-the-player-report-data.md))
<!-- roadmap:auto:end -->
