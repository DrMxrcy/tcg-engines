# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Promo: Oswald - Unpredictable Rabbit (D23 #0) ([notes](.roadmap/notes/2026-12-18-promo-oswald-unpredictable-rabbit-d23-0.md))
- Bot: cap free location moves per character per turn ([notes](.roadmap/notes/2026-12-17-bot-cap-free-location-moves-per-character-per-turn.md))
- (was #35) Lorcana: return or play-for-free choices with cost 2 or less are refused (Woody - Helping a Friend, Woody - Jungle Guide, Lyle Rourke - Crystallized Commander) ([archived plan](.roadmap/archive/035-lorcana-return-or-play-for-free-choices-with-cost-2-or-less-are-refused-woody-helping-a-friend-woody-jungle-guide-lyle.md))
- (was #34) Lorcana: "choose and discard a card" on play is refused (Calhoun, David Xanatos, Milo Thatch, Rapunzel, Tod, Scrooge, Infra-Pink Specs) ([archived plan](.roadmap/archive/034-lorcana-choose-and-discard-a-card-on-play-is-refused-calhoun-david-xanatos-milo-thatch-rapunzel-tod-scrooge-infra-pink.md))
- (was #32) Lorcana: Héctor Rivera - Worldwide Sensation BIG HIT look offers none of the song cards on top (set14-106) ([archived plan](.roadmap/archive/032-lorcana-h-ctor-rivera-worldwide-sensation-big-hit-look-offers-none-of-the-song-cards-on-top-set14-106.md))
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
- (was #23) Promo: two definitions of the P2-026 Moana - Adventurer of Land and Sea promo (Moana and Vaiana) plus a dead legacy file ([archived plan](.roadmap/archive/023-promo-two-definitions-of-the-p2-026-moana-adventurer-of-land-and-sea-promo-moana-and-vaiana-plus-a-dead-legacy-file.md))
- (was #24) Illumineer's Quest sets Q1, Q2, Q3: 103 cards have no engine definition ([archived plan](.roadmap/archive/024-illumineer-s-quest-sets-q1-q2-q3-103-cards-have-no-engine-definition.md))
- (was #22) Promo definitions: assert each promo equals its base card and remove 17 cosmetic drifts (163 of 182 promo files have no test) ([archived plan](.roadmap/archive/022-promo-definitions-assert-each-promo-equals-its-base-card-and-remove-17-cosmetic-drifts-163-of-182-promo-files-have-no.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v0.2.0**

## 📊 Versions

### [x] v0.1.0 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.1 — 100% · 26 items · shipped 2026-12-12 ([history](CHANGELOG.internal.md))

### [x] v0.1.2 — 100% · 22 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.1.3 — 100% · 13 items · shipped 2026-12-18 ([history](CHANGELOG.internal.md))

### [x] v0.2.0 — 100%
- [x] **#30 New promo-only cards: Hades - Dark Usurper (C3 28a/28b/29) and Oswald - Unpredictable Rabbit (D23 0) have no engine definition** `feature` — 100% ([plan](.roadmap/plans/030-new-promo-only-cards-hades-dark-usurper-c3-28a-28b-29-and-oswald-unpredictable-rabbit-d23-0-have-no-engine-definition.md))
- [x] **#97 Lorcana: the planner fills its permutation cap with orderings of the first target combination, so later combinations are never tried** `bug` — 100% ([plan](.roadmap/plans/097-lorcana-the-planner-fills-its-permutation-cap-with-orderings-of-the-first-target-combination-so-later-combinations-are.md))
- [x] **#98 Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden** `bug` — 100% ([plan](.roadmap/plans/098-lorcana-getavailablemoves-checks-only-the-first-four-ready-items-for-the-exert-items-alternative-cost-so-a-legal-play.md))
- [x] **#99 Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player** `bug` — 100% ([plan](.roadmap/plans/099-lorcana-targetselectionresolved-is-shared-across-players-so-a-multi-player-zero-minimum-discard-would-skip-the-second.md))
- [x] **#100 Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)** `bug` — 100% ([plan](.roadmap/plans/100-lorcana-draw-mill-gain-lore-and-lose-lore-each-player-switches-still-act-in-seat-order-instead-of-active-player-first.md))
- [x] **#101 Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song** `bug` — 100% ([plan](.roadmap/plans/101-lorcana-mirabel-curious-child-s-reveal-opens-no-reveal-window-so-the-opponent-never-sees-the-revealed-song.md))

### [ ] v0.3.0 — 0%
- [ ] **#75 Test the engine paths the app depends on that no suite runs (save/restore 2%, replay 5%, view filter 0%) and the 678 card files without active tests** `chore` — 0% ([plan](.roadmap/plans/075-test-the-engine-paths-the-app-depends-on-that-no-suite-runs-save-restore-2-replay-5-view-filter-0-and-the-678-card.md))
- [ ] **#89 Follow-up: Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit — remaining steps** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/089-follow-up-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit-remaining-steps.md))
<!-- roadmap:auto:end -->
