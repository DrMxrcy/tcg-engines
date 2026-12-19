# Format Coconut live probes (fivem, 5b8b5bed3, 2026-12-19)

Probe files (uncommitted) in ~/wt-coco on fivem: lorcana-engine/src/testing/coco-probe-game.test.ts, lorcana-cards/src/cards/coco-probe-cards.test.ts, lorcana-cards/src/cards/coco-probe-headless.test.ts.

- PASS: 3/4-seat real setup, mulligan in turn order from first player, 4-seat rotation, first player skips draw, loreToWin 25 (20 does not win, 25 wins).
- FAIL: concede by 1 of 3 ends the match (concede.ts players.find); deck-out of 1 of 3 ends the match (pass-turn.ts:656 getOpponents[0]).
- FAIL: target "OPPONENT" always player_two (Thievery, Stabbington Brother, The Bare Necessities: player_three illegal target); each-opponent cards hit one opponent (Lucifer - Cunning Cat, Stitch - Experiment 626).
- PASS: sing trigger with Princess filter; Merida action vs challenge damage; Belle additional ink.
- FAIL: lore-value-of trigger-subject reads wrong (quest trigger gave 3 for expected 6; singer lore 0) — Ariel Coconut blocked; check existing cards using it.
- FAIL: Tinker Bell-style sourceFilter re-triggers on its own damage (dmg 6 vs 2); no "other abilities" field.
- FAIL: once-per-game not enforced.
- PASS: headless bot 15 games each 3p/4p at 20/25 lore, all winners, no limits/concedes.
- Existing multiplayer tests green except definition.test.ts (expects exactly 2 players; known baseline failure, upstream intent risk).
