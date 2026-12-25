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

### [x] v0.8.5 — 100% · 45 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [x] v0.8.6 — 100% · 17 items · shipped 2026-12-24 ([history](CHANGELOG.internal.md))

### [ ] v0.8.7 — 0%
- [ ] **#358 Lorcana: matching deck text with unknown card names is slow** `bug` — 0% ([plan](.roadmap/plans/358-lorcana-matching-deck-text-with-unknown-card-names-is-slow.md))
- [ ] **#359 Lorcana: the bot is offered no payment when it can discard more than eight cards** `bug` — 0% ([plan](.roadmap/plans/359-lorcana-the-bot-is-offered-no-payment-when-it-can-discard-more-than-eight-cards.md))
- [ ] **#360 Lorcana: a manual move accepts amounts that are not whole numbers** `bug` — 0% ([plan](.roadmap/plans/360-lorcana-a-manual-move-accepts-amounts-that-are-not-whole-numbers.md))
- [ ] **#361 Lorcana: with 3 or 4 players the bot can score targets against a player who left** `bug` — 0% ([plan](.roadmap/plans/361-lorcana-with-3-or-4-players-the-bot-can-score-targets-against-a-player-who-left.md))
- [ ] **#362 Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice** `bug` — 0% ([plan](.roadmap/plans/362-lorcana-the-bot-never-considers-banishing-the-card-itself-in-a-do-this-or-banish-choice.md))
- [ ] **#363 Lorcana: a state sent in compact form loses the cards revealed at that time** `bug` — 0% ([plan](.roadmap/plans/363-lorcana-a-state-sent-in-compact-form-loses-the-cards-revealed-at-that-time.md))
- [ ] **#364 Lorcana: reading compact states keeps memory for every match** `bug` — 0% ([plan](.roadmap/plans/364-lorcana-reading-compact-states-keeps-memory-for-every-match.md))
- [ ] **#365 Lorcana: the unused command checks in security.ts do not do what they say** `bug` — 0% ([plan](.roadmap/plans/365-lorcana-the-unused-command-checks-in-security-ts-do-not-do-what-they-say.md))
- [ ] **#366 Shared: the native protocol schema files are out of date and their test fails** `bug` — 0% ([plan](.roadmap/plans/366-shared-the-native-protocol-schema-files-are-out-of-date-and-their-test-fails.md))
- [ ] **#367 Shared: a deleted old replay comes back when the page is loaded again** `bug` — 0% ([plan](.roadmap/plans/367-shared-a-deleted-old-replay-comes-back-when-the-page-is-loaded-again.md))
- [ ] **#368 Shared: the mobile board test for the scroll cue fails in simulator-ui** `bug` — 0% ([plan](.roadmap/plans/368-shared-the-mobile-board-test-for-the-scroll-cue-fails-in-simulator-ui.md))
- [ ] **#369 Lorcana: a player can choose ink they never saw by its real card id** `bug` — 0% ([plan](.roadmap/plans/369-lorcana-a-player-can-choose-ink-they-never-saw-by-its-real-card-id.md))

### [ ] v0.9.0 — 0%
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
