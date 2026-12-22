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
**Current version: v0.7.0**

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

### [x] v0.7.0 — 100%
- [x] **#187 Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots** `bug` — 100% ([plan](.roadmap/plans/187-lorcana-ismcts-determinization-leaves-a-stale-cardindex-entry-when-the-unseen-pool-is-larger-than-its-slots.md))
- [x] **#209 Lorcana: with no playable Robot, the planner offers Syndrome - Out for Revenge answers that do nothing (cards in play, non-Robots, too expensive Robots)** `bug` — 100% ([plan](.roadmap/plans/209-lorcana-with-no-playable-robot-the-planner-offers-syndrome-out-for-revenge-answers-that-do-nothing-cards-in-play-non.md))
- [x] **#210 Lorcana: the controller of Flynn Rider, Tiana or Source of the Vine gets a needless prompt before the challenging or current player chooses** `bug` — 100% ([plan](.roadmap/plans/210-lorcana-the-controller-of-flynn-rider-tiana-or-source-of-the-vine-gets-a-needless-prompt-before-the-challenging-or.md))
- [x] **#211 Lorcana bot: keep the last copy of a Shift base or Shift card when its partner is ready and another card can be inked** `feature` — 100% ([plan](.roadmap/plans/211-lorcana-bot-keep-the-last-copy-of-a-shift-base-or-shift-card-when-its-partner-is-ready-and-another-card-can-be-inked.md))

### [ ] v0.8.0 — 0%
- [ ] **#183 Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps** `feature` — 0% ([plan](.roadmap/plans/183-follow-up-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#184 Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/184-follow-up-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play.md))
- [ ] **#212 Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)** `bug` — 0% ([plan](.roadmap/plans/212-lorcana-resolvebag-execution-lets-the-move-s-own-params-replace-stored-trigger-data-eventsnapshot-chooserplayerid.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
