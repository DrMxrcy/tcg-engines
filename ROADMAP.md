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

### [ ] v0.8.3 — 81%
- [x] **#229 Lorcana: a hidden inkwell card carries its name and stats after a judge projection** `bug` — 100% ([plan](.roadmap/plans/229-lorcana-a-hidden-inkwell-card-carries-its-name-and-stats-after-a-judge-projection.md))
- [x] **#230 Lorcana: a move stays undoable after its automatic trigger draws a card (client connection path)** `bug` — 100% ([plan](.roadmap/plans/230-lorcana-a-move-stays-undoable-after-its-automatic-trigger-draws-a-card-client-connection-path.md))
- [x] **#231 Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it** `bug` — 100% ([plan](.roadmap/plans/231-lorcana-declining-a-later-target-prompt-cancels-a-mandatory-effect-or-drops-the-steps-after-it.md))
- [x] **#232 Lorcana: malformed move input makes a validator throw instead of refusing the move** `bug` — 100% ([plan](.roadmap/plans/232-lorcana-malformed-move-input-makes-a-validator-throw-instead-of-refusing-the-move.md))
- [x] **#233 Lorcana: "remove up to N damage" accepts a fractional amount** `bug` — 100% ([plan](.roadmap/plans/233-lorcana-remove-up-to-n-damage-accepts-a-fractional-amount.md))
- [x] **#235 Lorcana: cards discarded to pay for Shift fire no discard triggers** `bug` — 100% ([plan](.roadmap/plans/235-lorcana-cards-discarded-to-pay-for-shift-fire-no-discard-triggers.md))
- [x] **#236 Lorcana: the priority clock charges the same overtime again on every command** `bug` — 100% ([plan](.roadmap/plans/236-lorcana-the-priority-clock-charges-the-same-overtime-again-on-every-command.md))
- [x] **#238 Lorcana multiplayer: number-like player IDs change the turn order** `bug` — 100% ([plan](.roadmap/plans/238-lorcana-multiplayer-number-like-player-ids-change-the-turn-order.md))
- [x] **#239 Lorcana: the bot's repeated-state counter survives undo and could make it concede** `bug` — 100% ([plan](.roadmap/plans/239-lorcana-the-bot-s-repeated-state-counter-survives-undo-and-could-make-it-concede.md))
- [x] **#240 Lorcana: the deck validator accepts unknown cards and negative quantities** `bug` — 100% ([plan](.roadmap/plans/240-lorcana-the-deck-validator-accepts-unknown-cards-and-negative-quantities.md))
- [x] **#241 Lorcana: deck-list text parsing has no quantity limit and a slow pattern** `bug` — 100% ([plan](.roadmap/plans/241-lorcana-deck-list-text-parsing-has-no-quantity-limit-and-a-slow-pattern.md))
- [x] **#242 Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs** `bug` — 100% ([plan](.roadmap/plans/242-lorcana-server-adapter-restoring-a-snapshot-without-cardsmaps-creates-new-random-card-ids.md))
- [x] **#234 Lorcana: the server move path accepts prevStateID and ignores it** `bug` — 100% ([plan](.roadmap/plans/234-lorcana-the-server-move-path-accepts-prevstateid-and-ignores-it.md))
- [x] **#237 Lorcana: an expired window or a forfeit can end a game with no winner or with a player who already left** `bug` — 100% ([plan](.roadmap/plans/237-lorcana-an-expired-window-or-a-forfeit-can-end-a-game-with-no-winner-or-with-a-player-who-already-left.md))
- [x] **#243 Lorcana: Sir Pellinore gives Support to himself and Elisa Maza may count herself** `bug` — 100% ([plan](.roadmap/plans/243-lorcana-sir-pellinore-gives-support-to-himself-and-elisa-maza-may-count-herself.md))
- [x] **#244 Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)** `bug` — 100% ([plan](.roadmap/plans/244-lorcana-can-t-ready-at-the-start-of-their-next-turn-ends-too-early-on-your-own-character-king-of-hearts-and-three-more.md))
- [x] **#245 Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits** `bug` — 100% ([plan](.roadmap/plans/245-lorcana-the-printings-of-winnie-the-pooh-hunny-wizard-have-different-traits.md))
- [x] **#246 Lorcana: the live server keeps every past state in stateHistory, which nothing reads** `bug` — 100% ([plan](.roadmap/plans/246-lorcana-the-live-server-keeps-every-past-state-in-statehistory-which-nothing-reads.md))
- [x] **#247 Lorcana: bot planning rebuilds deck profiles on the fast path and lists every combination before cutting** `bug` — 100% ([plan](.roadmap/plans/247-lorcana-bot-planning-rebuilds-deck-profiles-on-the-fast-path-and-lists-every-combination-before-cutting.md))
- [x] **#248 Lorcana: Sing Together is offered while its player can't play actions** `bug` — 100% ([plan](.roadmap/plans/248-lorcana-sing-together-is-offered-while-its-player-can-t-play-actions.md))
- [ ] **#249 Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover** `chore` — 0% ([plan](.roadmap/plans/249-lorcana-review-the-engine-parts-the-2026-12-22-adversarial-review-did-not-cover.md))
- [ ] **#252 Coconut: add the missing cases to six thin card tests** `chore` — 0% ([plan](.roadmap/plans/252-coconut-add-the-missing-cases-to-six-thin-card-tests.md))
- [x] **#253 Lorcana: a filtered player view still carries the match seed and draw count** `bug` — 100% ([plan](.roadmap/plans/253-lorcana-a-filtered-player-view-still-carries-the-match-seed-and-draw-count.md))
- [x] **#254 Lorcana: 8 tests that have failed since the upstream baseline: a stale 2-seat check and 7 legacy-card-map tests that need a repo we do not have** `bug` — 100% ([plan](.roadmap/plans/254-lorcana-8-tests-that-have-failed-since-the-upstream-baseline-a-stale-2-seat-check-and-7-legacy-card-map-tests-that-need.md))
- [x] **#255 Lorcana: cards leaving the discard by other effects do not trigger "a card leaves your discard" (Magic Broom, The Black Cauldron with Kristoff - Icy Explorer)** `bug` — 100% ([plan](.roadmap/plans/255-lorcana-cards-leaving-the-discard-by-other-effects-do-not-trigger-a-card-leaves-your-discard-magic-broom-the-black.md))
- [x] **#256 Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one** `bug` — 100% ([plan](.roadmap/plans/256-lorcana-the-printed-replacement-index-is-cached-by-state-id-and-match-id-so-another-engine-with-the-same-match-id-can.md))
- [x] **#257 Lorcana: Merlin's Wand gives no discount to one name of a revealed two-name card** `bug` — 100% ([plan](.roadmap/plans/257-lorcana-merlin-s-wand-gives-no-discount-to-one-name-of-a-revealed-two-name-card.md))
- [ ] **#258 Shared code: review the packages Lorcana depends on and fix the proven bugs** `chore` — 0% ([plan](.roadmap/plans/258-shared-code-review-the-packages-lorcana-depends-on-and-fix-the-proven-bugs.md))

### [ ] v0.9.0 — 0%
- [ ] **#251 Bot: quest with Support first when it makes a strength-based removal lethal** `feature` — 0% ([plan](.roadmap/plans/251-bot-quest-with-support-first-when-it-makes-a-strength-based-removal-lethal.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
