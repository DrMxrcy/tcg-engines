# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Bot: play Support onto a "deal damage equal to strength" remover before using it, so the removal becomes lethal (app handoff 3 item 12; fits FEAT-128 ISMCTS or a planner combo check)
- (was #129) Lorcana: expose start/end-of-turn trigger kinds and locations as move/quest subjects in the public ability types ([archived plan](.roadmap/archive/129-lorcana-expose-start-end-of-turn-trigger-kinds-and-locations-as-move-quest-subjects-in-the-public-ability-types.md))
- Replay public game logs through the engine to check rules conformance ([notes](.roadmap/notes/2026-12-19-replay-public-game-logs-through-the-engine-as-a-rules-regression-corpus.md))
- Engine-owned session interface for the app: awaiting / view-for-seat / enumerate legal moves / submit / result, so the client stays thin (idea from bjorvack/lorcana-web) ([notes](.roadmap/notes/2026-12-19-engine-owned-session-interface-for-the-app-awaiting-view-for-seat-enumerate-legal-moves-submit-result-so-the-client.md))
- Bot: cap free location moves per character per turn ([notes](.roadmap/notes/2026-12-17-bot-cap-free-location-moves-per-character-per-turn.md))
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v0.6.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100% · 6 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.3.0 — 100% · 25 items · shipped 2026-12-19 ([history](CHANGELOG.internal.md))

### [x] v0.4.0 — 100% · 39 items · shipped 2026-12-20 ([history](CHANGELOG.internal.md))

### [x] v0.5.0 — 100% · 28 items · shipped 2026-12-20 ([history](CHANGELOG.internal.md))

### [x] v0.6.0 — 100%
- [x] **#152 Coconut: record the rulings for questions no official source answers** `chore` — 100% ([plan](.roadmap/plans/152-coconut-record-the-rulings-for-questions-no-official-source-answers.md))
- [x] **#153 Lorcana engine pieces for Coconut: once-per-game, lore amounts from the trigger subject, "other abilities" trigger sources** `feature` — 100% ([plan](.roadmap/plans/153-lorcana-engine-pieces-for-coconut-once-per-game-lore-amounts-from-the-trigger-subject-other-abilities-trigger-sources.md))
- [x] **#154 Lorcana small effects for Coconut: ability-cost reduction, {E} on drying characters, "without an ability", strength vs each opposing character, John Silver's new text** `feature` — 100% ([plan](.roadmap/plans/154-lorcana-small-effects-for-coconut-ability-cost-reduction-e-on-drying-characters-without-an-ability-strength-vs-each.md))
- [x] **#155 Lorcana: grant Shift to cards outside play (Mickey Coconut)** `feature` — 100% ([plan](.roadmap/plans/155-lorcana-grant-shift-to-cards-outside-play-mickey-coconut.md))
- [x] **#156 Lorcana: Coconut source per player (outside the game, untargetable, never "in play", removed when its player leaves)** `feature` — 100% ([plan](.roadmap/plans/156-lorcana-coconut-source-per-player-outside-the-game-untargetable-never-in-play-removed-when-its-player-leaves.md))
- [x] **#157 Coconut card data: all 31 Coconuts at their current version, with a test each and an update checklist** `feature` — 100% ([plan](.roadmap/plans/157-coconut-card-data-all-31-coconuts-at-their-current-version-with-a-test-each-and-an-update-checklist.md))
- [x] **#158 Coconut deck validation: 60+ cards, 4 of the linked card, otherwise singleton, up to 3 inks including the Coconut, Bend to My Will banned** `feature` — 100% ([plan](.roadmap/plans/158-coconut-deck-validation-60-cards-4-of-the-linked-card-otherwise-singleton-up-to-3-inks-including-the-coconut-bend-to-my.md))
- [x] **#159 Coconut preset (25 lore) and a 4-player Coconut bot gate** `feature` — 100% ([plan](.roadmap/plans/159-coconut-preset-25-lore-and-a-4-player-coconut-bot-gate.md))
- [x] **#205 Lorcana: concede is refused during the setup stages (choose first player, mulligan), although CR 2.3.3.4 allows conceding at any point including Setup** `bug` — 100% ([plan](.roadmap/plans/205-lorcana-concede-is-refused-during-the-setup-stages-choose-first-player-mulligan-although-cr-2-3-3-4-allows-conceding-at.md))

### [ ] v0.7.0 — 0%
- [ ] **#183 Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps** `feature` — 0% ([plan](.roadmap/plans/183-follow-up-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md))
- [ ] **#184 Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/184-follow-up-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play.md))
- [ ] **#187 Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots** `bug` — 0% ([plan](.roadmap/plans/187-lorcana-ismcts-determinization-leaves-a-stale-cardindex-entry-when-the-unseen-pool-is-larger-than-its-slots.md))

### [ ] v1.0.0 — 0%
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
