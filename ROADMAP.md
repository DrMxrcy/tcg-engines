# 🗺️ Roadmap: tcg-engines (illumineer.ink engine work)

## 💡 Idea Incubator
- Lorcana rules: does "Vaiana - Adventurer of Land and Sea" (P2-026 EN, own printing) count as "Moana" for name effects and the 4-copy limit? ([notes](.roadmap/notes/2026-12-03-lorcana-rules-does-vaiana-adventurer-of-land-and-sea-p2-026-en-own-printing-count-as-moana-for-name-effects-and-the-4.md))
- (was #23) Promo: two definitions of the P2-026 Moana - Adventurer of Land and Sea promo (Moana and Vaiana) plus a dead legacy file ([archived plan](.roadmap/archive/023-promo-two-definitions-of-the-p2-026-moana-adventurer-of-land-and-sea-promo-moana-and-vaiana-plus-a-dead-legacy-file.md))
- (was #24) Illumineer's Quest sets Q1, Q2, Q3: 103 cards have no engine definition ([archived plan](.roadmap/archive/024-illumineer-s-quest-sets-q1-q2-q3-103-cards-have-no-engine-definition.md))
- (was #22) Promo definitions: assert each promo equals its base card and remove 17 cosmetic drifts (163 of 182 promo files have no test) ([archived plan](.roadmap/archive/022-promo-definitions-assert-each-promo-equals-its-base-card-and-remove-17-cosmetic-drifts-163-of-182-promo-files-have-no.md))
<!-- Free-form; sync never rewrites this region. ONE bullet per idea (`roadmap.py idea`).
     Long write-ups (brainstorms, review findings) go to .roadmap/notes/ files and get linked. -->
<!-- roadmap:auto:start -->
**Current version: v0.1.0**

## 📊 Versions

### [ ] v0.1.0 — 88%
- [x] **#5 Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)** `bug` — 100% ([plan](.roadmap/plans/005-lorcana-once-per-turn-triggers-are-queued-and-resolve-with-no-effect-group-c-4-card-tests.md))
- [x] **#19 Lorcana: multi-card filtered scries may still stall the automated planner after the #235 fix (Abby Park, Fred, Belle, Mama Imelda, Roxanne)** `bug` — 100% ([plan](.roadmap/plans/019-lorcana-multi-card-filtered-scries-may-still-stall-the-automated-planner-after-the-235-fix-abby-park-fred-belle-mama.md))
- [x] **#10 Lorcana: optional pay-cost inside a trigger cannot be paid with an ink drop (Arthur - Novice Blacksmith set14-185 and kin)** `bug` — 100% ([plan](.roadmap/plans/010-lorcana-optional-pay-cost-inside-a-trigger-cannot-be-paid-with-an-ink-drop-arthur-novice-blacksmith-set14-185-and-kin.md))
- [x] **#9 Lorcana: Gigi - Best in Snow lost her printed Alert keyword (set11-189)** `bug` — 100% ([plan](.roadmap/plans/009-lorcana-gigi-best-in-snow-lost-her-printed-alert-keyword-set11-189.md))
- [x] **#11 Lorcana: Anna - Diplomatic Queen pays 2 ink per mode, so the discard mode is free against an empty hand (set5-85)** `bug` — 100% ([plan](.roadmap/plans/011-lorcana-anna-diplomatic-queen-pays-2-ink-per-mode-so-the-discard-mode-is-free-against-an-empty-hand-set5-85.md))
- [x] **#12 Lorcana: Iago, Rapunzel and Gazelle gain-keyword/restriction durations are wrong (set1-80, set8-101, set6-88)** `bug` — 100% ([plan](.roadmap/plans/012-lorcana-iago-rapunzel-and-gazelle-gain-keyword-restriction-durations-are-wrong-set1-80-set8-101-set6-88.md))
- [x] **#8 Lorcana: Leaning Tower of Cheese-a gives Ward at four or more copies, ruling says exactly four (set14-101)** `bug` — 100% ([plan](.roadmap/plans/008-lorcana-leaning-tower-of-cheese-a-gives-ward-at-four-or-more-copies-ruling-says-exactly-four-set14-101.md))
- [x] **#29 Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)** `bug` — 100% ([plan](.roadmap/plans/029-lorcana-alma-accepting-grandmother-triggers-once-per-singer-under-sing-together-printed-text-says-one-or-more-of-your.md))
- [x] **#20 Promo: Pocahontas - Guiding the Tribe (PD1-003) plays a character with cost 1 or less, printed text says cost 1** `bug` — 100% ([plan](.roadmap/plans/020-promo-pocahontas-guiding-the-tribe-pd1-003-plays-a-character-with-cost-1-or-less-printed-text-says-cost-1.md))
- [x] **#21 Promo: D23 Oswald - The Lucky Rabbit (d23-006) carries older, different rules wording than its base card (and Bruno Madrigal d23-004)** `bug` — 100% ([plan](.roadmap/plans/021-promo-d23-oswald-the-lucky-rabbit-d23-006-carries-older-different-rules-wording-than-its-base-card-and-bruno-madrigal.md))
- [ ] **#25 Promo printings with no engine file of their own: 22 across P1, P2, C2 and P4, plus 4 Challenge promos numbered differently** `feature` — 33% (+1 waiting) ([plan](.roadmap/plans/025-promo-printings-with-no-engine-file-of-their-own-22-across-p1-p2-c2-and-p4-plus-4-challenge-promos-numbered-differently.md))
- [x] **#28 Promo definitions: assert each promo equals its base card and remove 18 cosmetic drifts (163 of 182 promo files have no test)** `refactor` — 100% ([plan](.roadmap/plans/028-promo-definitions-assert-each-promo-equals-its-base-card-and-remove-18-cosmetic-drifts-163-of-182-promo-files-have-no.md))
- [ ] **#27 Hand the app the 16 D23 promo to engine file mapping to settle the 13 fabricated D23 rows** `chore` — 33% (+1 waiting) ([plan](.roadmap/plans/027-hand-the-app-the-16-d23-promo-to-engine-file-mapping-to-settle-the-13-fabricated-d23-rows.md))
- [x] **#26 Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope** `chore` — 100% ([plan](.roadmap/plans/026-audit-epcot-and-other-park-event-promos-against-the-engine-and-record-coconut-as-out-of-scope.md))
- [x] **#3 Lorcana card tests, group A: 17 stale look/scry/top-of-deck tests fail at 6de59de1** `bug` — 100% ([plan](.roadmap/plans/003-lorcana-card-tests-group-a-17-stale-look-scry-top-of-deck-tests-fail-at-6de59de1.md))
- [x] **#4 Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played** `bug` — 100% ([plan](.roadmap/plans/004-lorcana-card-tests-group-b-5-fixtures-with-lethal-damage-are-banished-when-the-card-is-played.md))
- [x] **#6 Lorcana card tests, group D: 3 tests assert an old event-log shape** `bug` — 100% ([plan](.roadmap/plans/006-lorcana-card-tests-group-d-3-tests-assert-an-old-event-log-shape.md))
- [x] **#7 Lorcana engine suite: 2 tests new at 6de59de1 fail** `bug` — 100% ([plan](.roadmap/plans/007-lorcana-engine-suite-2-tests-new-at-6de59de1-fail.md))
- [x] **#13 Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase** `chore` — 100% ([plan](.roadmap/plans/013-review-upstream-public-syncs-2026-w42-233-and-w43-234-for-lorcana-changes-before-the-next-rebase.md))
- [ ] **#14 Post the Ambush! upstream issue (blocked on owner OK)** `chore` — 0% (+1 waiting) ([plan](.roadmap/plans/014-post-the-ambush-upstream-issue-blocked-on-owner-ok.md))
- [ ] **#15 Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit** `chore` — 33% (+1 waiting) ([plan](.roadmap/plans/015-track-upstream-intake-of-236-237-and-238-so-the-app-can-return-its-pin-to-an-upstream-commit.md))
- [x] **#1 Lorcana: Ambush! deals the exerted character's strength, not the chosen target's** `bug` — 100% ([plan](.roadmap/plans/001-lorcana-ambush-deals-the-exerted-character-s-strength-not-the-chosen-target-s.md))
- [x] **#2 Lorcana: automated scry planner reads the bottom of the deck (upstream #235)** `bug` — 100% ([plan](.roadmap/plans/002-lorcana-automated-scry-planner-reads-the-bottom-of-the-deck-upstream-235.md))
- [x] **#16 Lorcana: Dodge! asks Ward and Evasive as two choices and damage moves offer the wrong side (upstream issue #238, fork PR #1)** `bug` — 100% ([plan](.roadmap/plans/016-lorcana-dodge-asks-ward-and-evasive-as-two-choices-and-damage-moves-offer-the-wrong-side-upstream-issue-238-fork-pr-1.md))
- [x] **#17 Lorcana: Jafar - Lamp Thief puts the wrong card on the bottom (upstream PR #236)** `bug` — 100% ([plan](.roadmap/plans/017-lorcana-jafar-lamp-thief-puts-the-wrong-card-on-the-bottom-upstream-pr-236.md))
- [x] **#18 Lorcana: match rule options for Pack Rush: hand size, lore goal, empty deck, starting ink (upstream PR #237)** `feature` — 100% ([plan](.roadmap/plans/018-lorcana-match-rule-options-for-pack-rush-hand-size-lore-goal-empty-deck-starting-ink-upstream-pr-237.md))

### [ ] v0.2.0 — 0%
- [ ] **#30 New promo-only cards: Hades - Dark Usurper (C3 28a/28b/29) and Oswald - Unpredictable Rabbit (D23 0) have no engine definition** `feature` — 0% ([plan](.roadmap/plans/030-new-promo-only-cards-hades-dark-usurper-c3-28a-28b-29-and-oswald-unpredictable-rabbit-d23-0-have-no-engine-definition.md))
<!-- roadmap:auto:end -->
