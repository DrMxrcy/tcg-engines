# Lorcana engine audit, 2026-12-09 (pin 78dab91a0)

Evidence for the roadmap items filed on 2026-12-09 (v0.1.1 to v0.2.0). Nothing in the engine was changed.

## Method
- Baseline on hp (docker node:24, bun 1.4.5): cards 10,798 pass / 7 fail (environment-only legacy-map), engine 1,391 / 1 (#241 seat test).
- Engine line coverage from both suites: 77.1% of 58,560 lines. Near 0%: core/runtime/persistence.ts 2%, replay.ts 5%, view-filter.ts 0%, security.ts 10%, network-state.ts 1%, time-control.ts 3%.
- Five static reviews (effects, triggers, moves, card data across 3,374 cards, automation/projection) produced about 60 candidates.
- Every candidate got a repro test asserting the correct rule plus control assertions that the setup worked (`repro/<domain>/`). The verdicts below come from those runs on hp.
- Seeded random bot games over all 14 sets (`harness/zz-audit-fuzz.test.ts`), final run of 1,200 games (raw results: `games-*.jsonl` here): 1,150 winners, 41 concessions (bot found no candidate: 29 move-damage, 12 other shapes), 9 action-limit hits (5 free location back-and-forth moves, 4 Desperate Plan discard loops), 14 snapshot differences (all only `G.staticEffectsVersion` off by one), replay deterministic, 2,658 distinct cards exercised. Failing seeds are listed on BUG-72, BUG-73, BUG-76, BUG-77 and CHORE-75.

## How to run a repro
Copy a file to `packages/lorcana/lorcana-cards/src/cards/zz-audit/<domain>/` in a stack checkout on hp, then:
`docker run --rm --cpus 2 -u $(id -u):$(id -g) -e HOME=/tmp/h -v $PWD:/w -w /w/submodules/lorcana/packages/lorcana/lorcana-cards node:24-bookworm bash -c 'export PATH=/w/.tools/bin:$PATH; bun test src/cards/zz-audit/<domain>/<file>'`
The fuzz, diag and snapshot-replay files go in `packages/lorcana/lorcana-simulator/src/testing/ai-strategy/` (env FUZZ_START, FUZZ_COUNT, FUZZ_SEEDS, FUZZ_OUT).

## Refuted (not engine bugs)
- BUG-32 Héctor Rivera, BUG-34 choose-and-discard on play, BUG-35 cost-2 return/play choices: engine correct (`repro/bot/b32, b34, b3235`); the app's ability audit is at fault.
- BUG-31: MegaBot is fine; Hidden Trap is confirmed (`repro/bot/b2final.test.ts`).
- Stitch - Experiment 626 discard filter, We Know the Way decline, the Alert keyword on 5 missingImplementation cards (Alert read from text), 4*Town Sing Together, Pongo - Determined Father opponent turn.
- Fuzz "61 cards": the harness counted cards under a character twice (also listed in limbo).
- Debug manual moves, concede for another player, and the RNG seed in client views are blocked by the app (client-action.ts whitelist, hidden-info.ts deletes ctx.random). The scry-selection leak is stripped by the app's board-masks.ts:346 for non-choosers.

## Not yet tested
BUG-33 (needs a rules ruling first), BUG-36, lethal-sweep ordering and zero-willpower banish, delayed "start of your next turn" triggers registered on the opponent's turn (no card uses it today), first-time-each-turn consumption when a trigger is skipped.

## Follow-up, 2026-12-10
- Second fuzz (`harness/zz-audit-fuzz2.test.ts`, seeds 2000-3799, running at the time of writing): deck modes by seed % 4 (two-ink, mono-ink, decks biased to cards the first run never played, single newer set 10-14) plus invariants checked after every action with an empty bag: no character or location left in play with damage >= willpower, no card stuck in limbo. First 625 games: 592 winners, 31 concessions (same families as BUG-72 and BUG-77, plus Russell, Roxanne, Search for Clues, Mother Gothel, Moana - Kakamora Leader), 2 action-limit (Desperate Plan, BUG-76), 0 crashes, 0 invariant hits, one save/load difference that is the same concession repeated in the reloaded game.
- Untested suspects (`repro/extra/x1-x8`): BUG-33 confirmed; BUG-36 narrowed to Christopher Robin - Hunny Sage; zero willpower not banished (BUG-78) and delayed "start of your next turn" one round late (BUG-79) confirmed; lethal sweep, first-time/once-per-turn consumption, shift state and Singer/Sing Together refuted (engine correct).
- CHORE-15 recheck: upstream unchanged since W41 and no response on #235, #238, #240, #241.
- Multiple singers (`repro/extra/x9-sing-together.test.ts`, 43 pass / 7 fail): the Sing Together rules in the move validator are correct (Second Star with two cost-5 Elsas, 3+ singers, short totals refused with no state change, exerted/drying/opposing/duplicate/non-character participants refused, Singer + Singer, per-singer triggers, shifted singers). The 7 failures are one bug (BUG-80): the planner and the song play options ignore sing-cost boosts.
- Card text vs model lint over all 3,374 cards plus a diff against the public Lorcast card data (stats, ink, classifications, text). Confirmed by test (`repro/extra/x10-card-lint.test.ts`): Shere Khan - Fearsome Tiger can choose himself (added to BUG-65); three "you may" effects run without asking (BUG-81). Refuted: Magical Hunny Staff duration (resolver hard-codes it). Lint false positives: "+1 for each X" amounts, look-at searches modelled as min 0. Lorcast diff: no ink or stat differences beyond null-vs-0 lore on locations; 6 Dreamborn/Storyborn classification differences (Megara - Captivating Cynic, Hercules - Daring Demigod, Iago - Reappearing Parrot, Huey - Savvy Nephew, Anna - Braving the Storm, Winnie the Pooh - Hunny Wizard), with no gameplay effect because no card text refers to Dreamborn or Storyborn; no missing cards except the Illumineer's Quest set (out of scope) and the "Format Coconut" reprints.
- To verify against official text (not filed): the P2 promo of Scar - Heartless Hunter is "TEETH AND AMBITIONS ... to deal 2 damage to another chosen character" on Lorcast while both engine printings use the set-6 "BARED TEETH ... chosen character"; Lorcast lists P1 #35 "Ursula's Lair - Eye of the Storm" as a cost-5 character while the engine's promo printing 004/035 is the cost-3 location. The 6 missingImplementation cards: Dalmatian Puppy (99-copy rule, added to BUG-36) and 5 Alert cards (Alert already works from the card text, test K11).
