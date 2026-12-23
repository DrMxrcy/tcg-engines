# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- (was #219) Follow-up: Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps — remaining steps ([archived plan](.roadmap/archive/219-follow-up-follow-up-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25.md))
- Rerun the search-bot comparison with the real Dogs deck once the app sends it ([notes](.roadmap/notes/2026-12-22-rerun-the-search-bot-comparison-with-the-real-dogs-deck-once-the-app-sends-it.md))
- Verify ranks 26-50 of the play-rate list once the app sends it ([notes](.roadmap/notes/2026-12-22-verify-ranks-26-50-of-the-play-rate-list-once-the-app-sends-it.md))
- Tighten thin Coconut card tests ([notes](.roadmap/notes/2026-12-22-tighten-thin-coconut-card-tests.md))
- Bot: play Support onto a "deal damage equal to strength" remover before using it, so the removal becomes lethal (app handoff 3 item 12; fits FEAT-128 ISMCTS or a planner combo check)
- (was #129) Lorcana: expose start/end-of-turn trigger kinds and locations as move/quest subjects in the public ability types ([archived plan](.roadmap/archive/129-lorcana-expose-start-end-of-turn-trigger-kinds-and-locations-as-move-quest-subjects-in-the-public-ability-types.md))
- Replay public game logs through the engine to check rules conformance ([notes](.roadmap/notes/2026-12-19-replay-public-game-logs-through-the-engine-as-a-rules-regression-corpus.md))
- Engine-owned session interface for the app: awaiting / view-for-seat / enumerate legal moves / submit / result, so the client stays thin (idea from bjorvack/lorcana-web) ([notes](.roadmap/notes/2026-12-19-engine-owned-session-interface-for-the-app-awaiting-view-for-seat-enumerate-legal-moves-submit-result-so-the-client.md))
- Bot: cap free location moves per character per turn ([notes](.roadmap/notes/2026-12-17-bot-cap-free-location-moves-per-character-per-turn.md))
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

### [ ] v0.8.2 — 0%
- [ ] **#221 Lorcana: moves use stale static bonuses after a lore or this-turn change (Isabela Madrigal - Golden Child quests for 4 instead of 1)** `bug` — 0% ([plan](.roadmap/plans/221-lorcana-moves-use-stale-static-bonuses-after-a-lore-or-this-turn-change-isabela-madrigal-golden-child-quests-for-4.md))
- [ ] **#222 Lorcana: a random discard from the opponent's hand can be undone after the card is seen** `bug` — 0% ([plan](.roadmap/plans/222-lorcana-a-random-discard-from-the-opponent-s-hand-can-be-undone-after-the-card-is-seen.md))
- [ ] **#223 Lorcana: a look-and-play effect resolves a card its player is not allowed to play (Pete - Games Referee against Robin Hood - Sharpshooter)** `bug` — 0% ([plan](.roadmap/plans/223-lorcana-a-look-and-play-effect-resolves-a-card-its-player-is-not-allowed-to-play-pete-games-referee-against-robin-hood.md))
- [ ] **#224 Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)** `bug` — 0% ([plan](.roadmap/plans/224-lorcana-same-name-effects-compare-raw-names-and-miss-two-name-cards-and-spelling-variants-one-and-only.md))
- [ ] **#225 Lorcana: inking a card from the discard does not count as a card leaving the discard (Moana - Curious Explorer)** `bug` — 0% ([plan](.roadmap/plans/225-lorcana-inking-a-card-from-the-discard-does-not-count-as-a-card-leaving-the-discard-moana-curious-explorer.md))
- [ ] **#226 Lorcana: Shift discard and exert-items costs accept the same card twice, and Shift accepts itself as payment** `bug` — 0% ([plan](.roadmap/plans/226-lorcana-shift-discard-and-exert-items-costs-accept-the-same-card-twice-and-shift-accepts-itself-as-payment.md))
- [ ] **#227 Lorcana: a Shift with a discard cost is offered when the cost cannot be paid** `bug` — 0% ([plan](.roadmap/plans/227-lorcana-a-shift-with-a-discard-cost-is-offered-when-the-cost-cannot-be-paid.md))
- [ ] **#228 Lorcana: cards put on the bottom of the deck in a random order use Math.random, so replay and crash recovery can differ (Come Out and Fight)** `bug` — 0% ([plan](.roadmap/plans/228-lorcana-cards-put-on-the-bottom-of-the-deck-in-a-random-order-use-math-random-so-replay-and-crash-recovery-can-differ.md))

### [ ] v0.8.3 — 0%
- [ ] **#229 Lorcana: a hidden inkwell card carries its name and stats after a judge projection** `bug` — 0% ([plan](.roadmap/plans/229-lorcana-a-hidden-inkwell-card-carries-its-name-and-stats-after-a-judge-projection.md))
- [ ] **#230 Lorcana: a move stays undoable after its automatic trigger draws a card (client connection path)** `bug` — 0% ([plan](.roadmap/plans/230-lorcana-a-move-stays-undoable-after-its-automatic-trigger-draws-a-card-client-connection-path.md))
- [ ] **#231 Lorcana: declining a later target prompt cancels a mandatory effect or drops the steps after it** `bug` — 0% ([plan](.roadmap/plans/231-lorcana-declining-a-later-target-prompt-cancels-a-mandatory-effect-or-drops-the-steps-after-it.md))
- [ ] **#232 Lorcana: malformed move input makes a validator throw instead of refusing the move** `bug` — 0% ([plan](.roadmap/plans/232-lorcana-malformed-move-input-makes-a-validator-throw-instead-of-refusing-the-move.md))
- [ ] **#233 Lorcana: "remove up to N damage" accepts a fractional amount** `bug` — 0% ([plan](.roadmap/plans/233-lorcana-remove-up-to-n-damage-accepts-a-fractional-amount.md))
- [ ] **#235 Lorcana: cards discarded to pay for Shift fire no discard triggers** `bug` — 0% ([plan](.roadmap/plans/235-lorcana-cards-discarded-to-pay-for-shift-fire-no-discard-triggers.md))
- [ ] **#236 Lorcana: the priority clock charges the same overtime again on every command** `bug` — 0% ([plan](.roadmap/plans/236-lorcana-the-priority-clock-charges-the-same-overtime-again-on-every-command.md))
- [ ] **#238 Lorcana multiplayer: number-like player IDs change the turn order** `bug` — 0% ([plan](.roadmap/plans/238-lorcana-multiplayer-number-like-player-ids-change-the-turn-order.md))
- [ ] **#239 Lorcana: the bot's repeated-state counter survives undo and could make it concede** `bug` — 0% ([plan](.roadmap/plans/239-lorcana-the-bot-s-repeated-state-counter-survives-undo-and-could-make-it-concede.md))
- [ ] **#240 Lorcana: the deck validator accepts unknown cards and negative quantities** `bug` — 0% ([plan](.roadmap/plans/240-lorcana-the-deck-validator-accepts-unknown-cards-and-negative-quantities.md))
- [ ] **#241 Lorcana: deck-list text parsing has no quantity limit and a slow pattern** `bug` — 0% ([plan](.roadmap/plans/241-lorcana-deck-list-text-parsing-has-no-quantity-limit-and-a-slow-pattern.md))
- [ ] **#242 Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs** `bug` — 0% ([plan](.roadmap/plans/242-lorcana-server-adapter-restoring-a-snapshot-without-cardsmaps-creates-new-random-card-ids.md))
- [ ] **#234 Lorcana: the server move path accepts prevStateID and ignores it** `bug` — 0% ([plan](.roadmap/plans/234-lorcana-the-server-move-path-accepts-prevstateid-and-ignores-it.md))
- [ ] **#237 Lorcana: an expired window or a forfeit can end a game with no winner or with a player who already left** `bug` — 0% ([plan](.roadmap/plans/237-lorcana-an-expired-window-or-a-forfeit-can-end-a-game-with-no-winner-or-with-a-player-who-already-left.md))
- [ ] **#243 Lorcana: Sir Pellinore gives Support to himself and Elisa Maza may count herself** `bug` — 0% ([plan](.roadmap/plans/243-lorcana-sir-pellinore-gives-support-to-himself-and-elisa-maza-may-count-herself.md))
- [ ] **#244 Lorcana: "can't ready at the start of their next turn" ends too early on your own character (King of Hearts and three more)** `bug` — 0% ([plan](.roadmap/plans/244-lorcana-can-t-ready-at-the-start-of-their-next-turn-ends-too-early-on-your-own-character-king-of-hearts-and-three-more.md))
- [ ] **#245 Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits** `bug` — 0% ([plan](.roadmap/plans/245-lorcana-the-printings-of-winnie-the-pooh-hunny-wizard-have-different-traits.md))
- [ ] **#246 Lorcana: the live server keeps every past state in stateHistory, which nothing reads** `bug` — 0% ([plan](.roadmap/plans/246-lorcana-the-live-server-keeps-every-past-state-in-statehistory-which-nothing-reads.md))
- [ ] **#247 Lorcana: bot planning rebuilds deck profiles on the fast path and lists every combination before cutting** `bug` — 0% ([plan](.roadmap/plans/247-lorcana-bot-planning-rebuilds-deck-profiles-on-the-fast-path-and-lists-every-combination-before-cutting.md))
- [ ] **#248 Lorcana: Sing Together is offered while its player can't play actions** `bug` — 0% ([plan](.roadmap/plans/248-lorcana-sing-together-is-offered-while-its-player-can-t-play-actions.md))
- [ ] **#249 Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover** `chore` — 0% ([plan](.roadmap/plans/249-lorcana-review-the-engine-parts-the-2026-12-22-adversarial-review-did-not-cover.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
