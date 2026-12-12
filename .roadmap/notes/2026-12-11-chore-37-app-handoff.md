# CHORE-37 handoff to the app: audit-harness gaps (2026-12-11)

For: illumineer.ink plan #960 (verify every supported card ability). Read-only input: `evals/ability-manifest/audit-state.json` on pin `7c66366eb`. This repo never edits the app; this note is evidence for the app's own checks.

## What it says

Of the 1,574 abilities the app's audit ran with no verdict, **1,496 are audit-harness gaps (b)**: the engine does the printed thing, shown by an engine test through the real move path, and the app's check could not set up or evaluate it. **65 are correct behaviour (c)**: the app's outcome (condition not met on a bare board, a refused move) is what the printed condition or the CR requires. **11 are engine bugs (a)**, tracked here (BUG-31 fixed on the pin candidate; BUG-60, 66, 81, 83-87 open). **2 are unprobed** promo printings with no engine card.

Per-row verdicts with evidence: `.roadmap/notes/chore-37-probes/verdicts-all.json` on branch `ink/roadmap` of the engine fork (key, bucket, group, verdict, evidence path). Probe tests: `chore-37-probes/slice-N/*.test.ts` (they run from `lorcana-cards/src/cards/zz-probe37/`).

## What the app could do (its decision)

- Rows whose evidence is an existing card test (1,148) or a passing probe: the app may count them verified by engine evidence, or add the missing scenario to its own checks. The group table below says which scenario each group lacks.
- (c) rows: a check that also builds the condition-met board would turn them into passes; the probes show the effect firing once the condition holds.
- Hints from the probes: triggers sit in the controller's bag until that player resolves them (several app "nothing changed" rows were unresolved bag entries); fixture deck arrays list the top card last.
- Unprobed: Donald Duck - Pie Slinger (Magical Places 2026) HUMBLE PIE / RAGING DUCK and Stitch - Rock Star (Magical Places 2026) ADORING FANS: the engine has no card file for these printings; the base printings (same text) pass. Check how the app maps these printings.

## Groups (b/c)

| group (bucket, shape) | (b) | (c) | rows with an existing engine test | probe files |
| --- | ---: | ---: | ---: | --- |
| not-built | not-built other | 158 | 0 | 131 | slice-4/p1.test.ts, slice-4/p2.test.ts |
| not-built | trigger-filter | 128 | 0 | 113 | slice-5/triggers.test.ts |
| condition | cond - | 64 | 44 | 62 | slice-1/statics-a.test.ts, slice-1/triggers-a.test.ts |
| no-check | conditional | 86 | 0 | 75 | slice-5/actions.test.ts |
| not-built | look setup | 53 | 0 | 43 | slice-4/p3.test.ts |
| other | other | 41 | 2 | 0 | slice-2/a.test.ts, slice-2/b.test.ts, slice-2/c.test.ts |
| choice | choice | 43 | 0 | 28 | slice-6/p2-hand-deck.test.ts, slice-6/p1-banish-ink.test.ts, slice-6/p6-ink-move-misc.test.ts |
| refused | refused | 33 | 3 | 0 | slice-3/probe-cost.test.ts, slice-3/probe-choose.test.ts, slice-3/probe-challenge-sing.test.ts |
| not-built | filter/target undefined | 36 | 0 | 28 | slice-6/p5-combat-sing.test.ts |
| not-built | trigger ink | 32 | 0 | 29 | slice-6/p6-ink-move-misc.test.ts |
| not-built | play setup | 31 | 0 | 26 | slice-5/actions.test.ts |
| no-check | grant-ability | 31 | 0 | 23 | slice-5/actions.test.ts |
| not-built | into-inkwell | 25 | 0 | 12 | slice-6/p3-into-inkwell.test.ts |
| not-built | return setup | 25 | 0 | 23 | slice-6/p2-hand-deck.test.ts |
| condition | cond gain-lore | 19 | 5 | 19 | slice-6/p6-ink-move-misc.test.ts, slice-6/p4-locations.test.ts |
| not-built | filter/target same-location-as-source | 21 | 0 | 10 | slice-6/p4-locations.test.ts |
| condition | cond gains | 15 | 6 | 15 | slice-3/probe-static.test.ts |
| cost | cost discardCards | 19 | 0 | 13 | slice-4/p4.test.ts |
| no-check | pay-cost | 19 | 0 | 17 | slice-3/probe-misc.test.ts |
| no-check | shuffle-into-deck | 19 | 0 | 12 | slice-2/d.test.ts |
| computed | computed filtered-count | 18 | 0 | 13 | slice-5/statics.test.ts |
| no-check | reveal-hand | 18 | 0 | 18 | - |
| not-built | discard setup | 17 | 0 | 14 | slice-5/actions.test.ts |
| no-check | move-to-location | 17 | 0 | 16 | slice-1/moves-a.test.ts |
| not-built | trigger banish | 17 | 0 | 16 | slice-4/p5.test.ts |
| not-built | target CHARACTERS_HERE | 16 | 0 | 4 | slice-5/locations.test.ts |
| no-check | select-target | 15 | 0 | 11 | slice-4/p4.test.ts |
| computed | computed other | 15 | 0 | 10 | slice-1/moves-a.test.ts |
| condition | cond draw | 12 | 2 | 12 | slice-6/p6-ink-move-misc.test.ts |
| not-built | filter/target location | 14 | 0 | 9 | slice-2/d.test.ts |
| not-built | filter/target self | 13 | 0 | 12 | slice-2/b.test.ts |
| no-check | static grant-ability | 12 | 0 | 10 | slice-5/statics.test.ts |
| condition | cond printed | 8 | 3 | 8 | slice-3/probe-static.test.ts |
| no-check | put-under | 11 | 0 | 10 | slice-3/probe-under.test.ts |
| computed | computed cards-under-self | 11 | 0 | 1 | slice-3/probe-under.test.ts |
| not-built | trigger remove-damage | 10 | 0 | 9 | slice-5/statics.test.ts |
| no-check | create-triggered-ability | 8 | 0 | 8 | - |
| no-check | search-deck | 8 | 0 | 6 | slice-4/p5.test.ts |
| no-check | for-each | 8 | 0 | 6 | slice-2/d.test.ts |
| not-built | trigger leave-play | 8 | 0 | 8 | - |
| no-check | static move-cost-reduction | 8 | 0 | 3 | slice-1/moves-a.test.ts |
| cost | cost banishItem | 7 | 0 | 6 | slice-3/probe-misc.test.ts |
| not-built | trigger put-card-under | 7 | 0 | 7 | - |
| not-built | trigger discard | 7 | 0 | 5 | slice-1/moves-a.test.ts |
| condition | cond a | 7 | 0 | 0 | slice-4/p4.test.ts |
| no-check | static grant-abilities-while-here | 6 | 0 | 6 | - |
| no-check | move-cards-from-under | 6 | 0 | 5 | slice-6/p6-ink-move-misc.test.ts |
| not-built | trigger move | 6 | 0 | 3 | slice-6/p6-ink-move-misc.test.ts |
| no-check | static property-modification | 6 | 0 | 5 | slice-3/probe-misc.test.ts |
| not-built | trigger exert | 6 | 0 | 6 | - |
| computed | computed for-each | 6 | 0 | 3 | slice-2/d.test.ts |
| cost | cost exertCharacters | 6 | 0 | 6 | - |
| no-check | name-a-card | 6 | 0 | 6 | - |
| no-check | create-replacement-effect | 6 | 0 | 6 | - |
| computed | computed difference | 6 | 0 | 4 | slice-4/p5.test.ts |
| not-built | filter/target has-keyword | 6 | 0 | 5 | slice-6/p5-combat-sing.test.ts |
| no-check | optional | 5 | 0 | 4 | slice-2/d.test.ts |
| no-check | reveal-and-route | 5 | 0 | 5 | - |
| not-built | filter/target attribute | 5 | 0 | 4 | slice-5/statics.test.ts |
| computed | computed characters-in-play | 5 | 0 | 3 | slice-1/triggers-a.test.ts, slice-1/moves-a.test.ts |
| computed | computed cards-in-hand | 5 | 0 | 1 | slice-3/probe-static.test.ts |
| condition | cond deal | 5 | 0 | 5 | - |
| not-built | filter/target cards-under | 5 | 0 | 5 | - |
| condition | cond itself | 5 | 0 | 5 | - |
| computed | computed clamp | 5 | 0 | 3 | slice-2/d.test.ts |
| not-built | trigger sing | 4 | 0 | 4 | - |
| not-built | trigger be-chosen | 4 | 0 | 4 | - |
| not-built | filter/target strength-comparison | 4 | 0 | 4 | - |
| not-built | trigger challenged-and-banished | 4 | 0 | 4 | - |
| no-check | choice | 4 | 0 | 4 | - |
| no-check | static self-play-condition | 4 | 0 | 2 | slice-1/moves-a.test.ts |
| no-check | reveal-top-card | 4 | 0 | 2 | slice-4/p5.test.ts |
| condition | cond banished | 4 | 0 | 3 | slice-5/statics.test.ts |
| computed | computed damage-on-self | 4 | 0 | 1 | slice-1/moves-a.test.ts |
| condition | cond lose-lore | 4 | 0 | 4 | slice-6/p6-ink-move-misc.test.ts |
| not-built | filter/target or | 4 | 0 | 2 | slice-5/statics.test.ts |
| not-built | filter/target at-location | 4 | 0 | 2 | slice-3/probe-misc.test.ts |
| cost | cost banishCharacter | 4 | 0 | 3 | slice-2/d.test.ts |
| computed | computed trigger-amount | 4 | 0 | 4 | - |
| not-built | trigger challenged | 4 | 0 | 4 | - |
| not-built | target CHOSEN_ITEM_OR_LOCATION | 4 | 0 | 4 | - |
| computed | computed items-in-play | 4 | 0 | 2 | slice-5/statics.test.ts |
| computed | computed lore-value-of | 3 | 0 | 3 | - |
| not-built | target CHOSEN_CHARACTER_OR_LOCATION | 3 | 0 | 3 | - |
| not-built | filter/target item | 3 | 0 | 3 | - |
| no-check | static lose-keyword | 3 | 0 | 2 | slice-2/d.test.ts |
| computed | computed source-attribute | 3 | 0 | 2 | slice-4/p5.test.ts |
| no-check | draw-until-hand-size | 3 | 0 | 3 | - |
| not-built | filter/target ink-type | 3 | 0 | 1 | slice-4/p5.test.ts |
| computed | computed | 3 | 0 | 2 | slice-2/d.test.ts |
| no-check | put-on-top | 3 | 0 | 3 | - |
| not-built | trigger draw | 3 | 0 | 3 | - |
| not-built | target YOUR_CHOSEN_CHARACTER | 3 | 0 | 3 | - |
| no-check | static sequence | 3 | 0 | 3 | - |
| not-built | filter/target not | 3 | 0 | 2 | slice-1/moves-a.test.ts |
| computed | computed willpower-of | 3 | 0 | 3 | - |
| no-check | cost-reduction | 2 | 0 | 2 | - |
| computed | computed count | 2 | 0 | 0 | slice-3/probe-static.test.ts |
| cost | cost inkDrops | 2 | 0 | 2 | - |
| no-check | static conditional | 2 | 0 | 2 | - |
| not-built | filter/target challenge-role | 2 | 0 | 2 | - |
| not-built | trigger ready | 2 | 0 | 2 | - |
| no-check | property-modification | 2 | 0 | 2 | - |
| computed | computed damage-on-target | 2 | 0 | 2 | - |
| no-check | static win-condition-modification | 2 | 0 | 0 | slice-2/d.test.ts |
| not-built | target YOUR_LOCATIONS | 2 | 0 | 1 | slice-3/probe-misc.test.ts |
| not-built | trigger leave-discard | 2 | 0 | 2 | - |
| computed | computed lore-lost | 2 | 0 | 2 | - |
| no-check | static grant-hand-inkability | 2 | 0 | 1 | slice-1/moves-a.test.ts |
| computed | computed DAMAGE_REMOVED | 2 | 0 | 2 | - |
| condition | cond returned | 2 | 0 | 2 | - |
| no-check | static reveal-top-card | 2 | 0 | 0 | slice-6/p6-ink-move-misc.test.ts |
| no-check | reveal-inkwell | 2 | 0 | 1 | slice-4/p5.test.ts |
| no-check | static optional | 2 | 0 | 2 | - |
| not-built | target TRIGGERING_CHARACTER | 2 | 0 | 2 | - |
| computed | computed strength-of | 2 | 0 | 2 | - |
| not-built | target CHOSEN_OPPOSING_DAMAGED_CHARACTER | 2 | 0 | 2 | - |
| no-check | enable-play-from-discard | 2 | 0 | 0 | slice-1/moves-a.test.ts |
| computed | computed classification-character-count | 2 | 0 | 1 | slice-3/probe-cost.test.ts |
| no-check | enable-play-from-under | 2 | 0 | 2 | - |
| no-check | static suppress-ability | 1 | 0 | 0 | slice-4/p5.test.ts |
| no-check | gain-keywords | 1 | 0 | 0 | slice-5/statics.test.ts |
| cost | cost exertItems | 1 | 0 | 1 | - |
| not-built | target ANOTHER_CHOSEN_CHARACTER | 1 | 0 | 1 | - |
| no-check | or | 1 | 0 | 1 | - |
| no-check | static additional-inkwell | 1 | 0 | 1 | - |
| not-built | target CHOSEN_DAMAGED_OPPOSING_CHARACTER | 1 | 0 | 1 | - |
| not-built | target ANOTHER_CHOSEN_CHARACTER_OF_YOURS | 1 | 0 | 1 | - |
| not-built | target YOUR_EVASIVE_CHARACTERS | 1 | 0 | 1 | - |
| no-check | static damage-source-stat-override | 1 | 0 | 1 | - |
| not-built | trigger boost | 1 | 0 | 1 | - |
| computed | computed trigger-target-attribute | 1 | 0 | 1 | - |
| not-built | target YOUR_OTHER_SEVEN_DWARFS_CHARACTERS | 1 | 0 | 1 | - |
| no-check | static stat-floor | 1 | 0 | 1 | - |
| no-check | reveal-until-match | 1 | 0 | 0 | slice-5/statics.test.ts |
| no-check | static cost-increase | 1 | 0 | 1 | - |
| not-built | target YOUR_CHOSEN_DAMAGED_CHARACTER | 1 | 0 | 1 | - |
| not-built | filter/target undamaged | 1 | 0 | 1 | - |
| not-built | target CHOSEN_EXERTED_CHARACTER | 1 | 0 | 1 | - |
| not-built | filter/target cost-comparison | 1 | 0 | 1 | - |
| not-built | filter/target challenged-this-turn | 1 | 0 | 1 | - |
| not-built | trigger ink-drop-removed | 1 | 0 | 1 | - |
| not-built | trigger damage | 1 | 0 | 1 | - |
| not-built | trigger return-to-hand | 1 | 0 | 1 | - |
| no-check | static grant-discard-inkability | 1 | 0 | 0 | slice-6/p6-ink-move-misc.test.ts |
| computed | computed turn-metric | 1 | 0 | 1 | - |
| computed | computed cards-in-discard | 1 | 0 | 1 | - |
| not-built | trigger banish-in-challenge | 1 | 0 | 1 | - |
| computed | computed target-attribute | 1 | 0 | 1 | - |
| not-built | trigger support | 1 | 0 | 1 | - |
| computed | computed reducer | 1 | 0 | 1 | - |
| not-built | target YOUR_PUPPY_CHARACTERS | 1 | 0 | 1 | - |
| no-check | additional-inkwell | 1 | 0 | 1 | - |
| no-check | static play-from-discard | 1 | 0 | 1 | - |
| computed | computed DISCARDED_CARD_LORE | 1 | 0 | 1 | - |
| no-check | reveal-tops-highest-cost-to-hand | 1 | 0 | 1 | - |
| no-check | count | 1 | 0 | 0 | slice-4/p5.test.ts |
