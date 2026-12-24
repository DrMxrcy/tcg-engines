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

### [ ] v0.8.4 — 0%
- [ ] **#259 Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell** `bug` — 0% ([plan](.roadmap/plans/259-lorcana-public-logs-name-cards-chosen-from-a-hidden-hand-or-facedown-inkwell.md))
- [ ] **#260 Lorcana: facedown cards under a character can be identified by every viewer (Boost)** `bug` — 0% ([plan](.roadmap/plans/260-lorcana-facedown-cards-under-a-character-can-be-identified-by-every-viewer-boost.md))
- [ ] **#261 Lorcana: Water Has Memory shows the deck's owner the names of their own top four cards** `bug` — 0% ([plan](.roadmap/plans/261-lorcana-water-has-memory-shows-the-deck-s-owner-the-names-of-their-own-top-four-cards.md))
- [ ] **#262 Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player** `bug` — 0% ([plan](.roadmap/plans/262-lorcana-charles-muntz-obsessive-explorer-shows-the-looked-at-card-to-every-player.md))
- [ ] **#263 Lorcana: the player filters for saves and replays keep every hand and deck** `bug` — 0% ([plan](.roadmap/plans/263-lorcana-the-player-filters-for-saves-and-replays-keep-every-hand-and-deck.md))
- [ ] **#264 Lorcana: 28 skipped card and engine tests and 123 assertions that never run** `bug` — 0% ([plan](.roadmap/plans/264-lorcana-28-skipped-card-and-engine-tests-and-123-assertions-that-never-run.md))
- [ ] **#265 Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)** `bug` — 0% ([plan](.roadmap/plans/265-lorcana-checks-that-cannot-fail-or-never-run-i18n-custom-events-frozen-lockfile.md))
- [ ] **#266 Lorcana: declining a chosen player's "you may" drops the later steps of the ability** `bug` — 0% ([plan](.roadmap/plans/266-lorcana-declining-a-chosen-player-s-you-may-drops-the-later-steps-of-the-ability.md))
- [ ] **#267 Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)** `bug` — 0% ([plan](.roadmap/plans/267-lorcana-choose-one-offers-modes-that-have-no-legal-target-jasmine-royal-seafarer-little-john-sir-reginald.md))

### [ ] v0.9.0 — 0%
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
