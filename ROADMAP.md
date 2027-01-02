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

### [x] v0.8.12 — 100% · 7 items · shipped 2026-12-31 ([history](CHANGELOG.internal.md))

### [x] v0.9.0 — 100% · 10 items · shipped 2027-01-01 ([history](CHANGELOG.internal.md))

### [ ] v0.9.1 — 83%
- [x] **#420 Lorcana simulator: two tests of the e2e page helper fail since the harness path changed** `bug` — 100% ([plan](.roadmap/plans/420-lorcana-simulator-two-tests-of-the-e2e-page-helper-fail-since-the-harness-path-changed.md))
- [x] **#421 Bot: some challenges that an opposing ability answers still count as free** `bug` — 100% ([plan](.roadmap/plans/421-bot-some-challenges-that-an-opposing-ability-answers-still-count-as-free.md))
- [ ] **#422 Bot ignores Resist when it counts damage** `bug` — 67% ([plan](.roadmap/plans/422-bot-ignores-resist-when-it-counts-damage.md))
- [ ] **#423 Bot: a strength strike ignores what the defender's ability takes** `bug` — 67% ([plan](.roadmap/plans/423-bot-a-strength-strike-ignores-what-the-defender-s-ability-takes.md))

### [ ] v1.0.0 — 0%
- [ ] **#413 Take the upstream public sync 2026-W53 (upstream PR 250) into ink/app after it merges** `chore` — 0% ([plan](.roadmap/plans/413-take-the-upstream-public-sync-2026-w53-upstream-pr-250-into-ink-app-after-it-merges.md))
- [ ] **#414 Offer our Lorcana fixes upstream again from the new history (PRs 236 and 237 were closed by the reset)** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/414-offer-our-lorcana-fixes-upstream-again-from-the-new-history-prs-236-and-237-were-closed-by-the-reset.md))
- [ ] **#415 Follow-up: Rebase ink/app and ink/roadmap onto the upstream history reset (6470c6fc2) without the player report data — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/415-follow-up-rebase-ink-app-and-ink-roadmap-onto-the-upstream-history-reset-6470c6fc2-without-the-player-report-data.md))
<!-- roadmap:auto:end -->
