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

### [ ] v0.8.6 — 0%
- [ ] **#320 Shared: a crafted replay file can use up all memory on import** `bug` — 0% ([plan](.roadmap/plans/320-shared-a-crafted-replay-file-can-use-up-all-memory-on-import.md))
- [ ] **#321 Shared: deck text with a very long line or millions of blank lines is slow to read** `bug` — 0% ([plan](.roadmap/plans/321-shared-deck-text-with-a-very-long-line-or-millions-of-blank-lines-is-slow-to-read.md))
- [ ] **#322 Shared: a replay step with a bad list position breaks playback** `bug` — 0% ([plan](.roadmap/plans/322-shared-a-replay-step-with-a-bad-list-position-breaks-playback.md))
- [ ] **#323 Shared: after one failed refresh the game connection can drop for good** `bug` — 0% ([plan](.roadmap/plans/323-shared-after-one-failed-refresh-the-game-connection-can-drop-for-good.md))
- [ ] **#324 Shared: one storage error hides the saved replays until the page is reloaded** `bug` — 0% ([plan](.roadmap/plans/324-shared-one-storage-error-hides-the-saved-replays-until-the-page-is-reloaded.md))
- [ ] **#325 Lorcana: measure the speed and small-gap findings of the review and file only the proven ones** `chore` — 0% ([plan](.roadmap/plans/325-lorcana-measure-the-speed-and-small-gap-findings-of-the-review-and-file-only-the-proven-ones.md))
- [ ] **#341 Lorcana: Shift does not carry over keywords lost and classifications gained for the turn** `bug` — 0% ([plan](.roadmap/plans/341-lorcana-shift-does-not-carry-over-keywords-lost-and-classifications-gained-for-the-turn.md))
- [ ] **#342 Lorcana: Sisu - Uniting Dragon can keep a Dragon out of hand and does not reveal the card to everyone** `bug` — 0% ([plan](.roadmap/plans/342-lorcana-sisu-uniting-dragon-can-keep-a-dragon-out-of-hand-and-does-not-reveal-the-card-to-everyone.md))
- [ ] **#343 Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang** `bug` — 0% ([plan](.roadmap/plans/343-lorcana-ursula-deceiver-of-all-can-replay-any-song-in-the-discard-not-only-the-one-she-sang.md))
- [ ] **#344 Lorcana: a static strength bonus that is dropped once is not given back in the same calculation** `bug` — 0% ([plan](.roadmap/plans/344-lorcana-a-static-strength-bonus-that-is-dropped-once-is-not-given-back-in-the-same-calculation.md))
- [ ] **#345 Lorcana: the simulator marks an opponent as able to act before the controller picks the trigger order** `bug` — 0% ([plan](.roadmap/plans/345-lorcana-the-simulator-marks-an-opponent-as-able-to-act-before-the-controller-picks-the-trigger-order.md))
- [ ] **#346 Lorcana: the bot may not plan a chosen exert cost when there are more cards than needed, or a Shift with several targets** `bug` — 0% ([plan](.roadmap/plans/346-lorcana-the-bot-may-not-plan-a-chosen-exert-cost-when-there-are-more-cards-than-needed-or-a-shift-with-several-targets.md))
- [ ] **#352 Lorcana: a prompt to choose facedown ink names cards the chooser never saw** `bug` — 0% ([plan](.roadmap/plans/352-lorcana-a-prompt-to-choose-facedown-ink-names-cards-the-chooser-never-saw.md))
- [ ] **#353 Lorcana: a "you may choose one" prompt accepts a mode that does not exist and uses the last one** `bug` — 0% ([plan](.roadmap/plans/353-lorcana-a-you-may-choose-one-prompt-accepts-a-mode-that-does-not-exist-and-uses-the-last-one.md))
- [ ] **#354 Lorcana: a host clock that jumps far back charges nobody until it catches up** `bug` — 0% ([plan](.roadmap/plans/354-lorcana-a-host-clock-that-jumps-far-back-charges-nobody-until-it-catches-up.md))
- [ ] **#355 Lorcana: the bot never moves to a location when it has to pay with ink drops** `bug` — 0% ([plan](.roadmap/plans/355-lorcana-the-bot-never-moves-to-a-location-when-it-has-to-pay-with-ink-drops.md))
- [ ] **#357 Lorcana: small leftovers of the v0.8.5 release review** `chore` — 0% ([plan](.roadmap/plans/357-lorcana-small-leftovers-of-the-v0-8-5-release-review.md))

### [ ] v0.9.0 — 0%
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
