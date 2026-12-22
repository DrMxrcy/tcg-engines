# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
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
**Current version: v0.8.0**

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

### [ ] v0.8.0 — 0%
- [ ] **#183 Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps** `feature` — 0% ([plan](.roadmap/plans/183-follow-up-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#184 Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/184-follow-up-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play.md))
- [ ] **#212 Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)** `bug` — 0% ([plan](.roadmap/plans/212-lorcana-resolvebag-execution-lets-the-move-s-own-params-replace-stored-trigger-data-eventsnapshot-chooserplayerid.md))
- [ ] **#215 Lorcana: triggers and activated abilities with a nested or inline free play accept a card they cannot play** `bug` — 0% ([plan](.roadmap/plans/215-lorcana-triggers-and-activated-abilities-with-a-nested-or-inline-free-play-accept-a-card-they-cannot-play.md))
- [ ] **#216 Lorcana: the bot plays Just in Time, When You Need Help or Just Call and declines its own effect** `bug` — 0% ([plan](.roadmap/plans/216-lorcana-the-bot-plays-just-in-time-when-you-need-help-or-just-call-and-declines-its-own-effect.md))
- [ ] **#217 Lorcana: skipping an impossible free play tells opponents what is not in the hand** `bug` — 0% ([plan](.roadmap/plans/217-lorcana-skipping-an-impossible-free-play-tells-opponents-what-is-not-in-the-hand.md))
- [ ] **#218 Lorcana multiplayer: a Flynn Rider, Tiana or Source of the Vine trigger still waiting when the deciding player leaves asks the removed player, and the game is stuck** `bug` — 0% ([plan](.roadmap/plans/218-lorcana-multiplayer-a-flynn-rider-tiana-or-source-of-the-vine-trigger-still-waiting-when-the-deciding-player-leaves.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
