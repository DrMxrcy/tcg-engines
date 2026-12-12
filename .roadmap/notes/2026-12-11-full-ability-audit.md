# CHORE-37: full ability audit (1,574 unverified abilities on pin 7c66366eb)

Source (read-only): `project-ink/evals/ability-manifest/audit-state.json` (revision of 2026-12-11 18:50, engine pin `7c66366ebad97a81338194917670a0b1eb25cf29`), 3,827 entries, 1,574 `unverified`. Buckets use the app's own classifier (`coverage-report.ts` NO_VERDICT regexes), so counts match `COVERAGE.md`.

The 45 refused moves named in the plan are now 37 rows in the "a move was refused" bucket on this revision (BUG-31..36 fixes and app-side changes moved the rest); every one is probed.

## Step 1: groups

Every row is in exactly one group: bucket (app reason) plus effect shape parsed from the reason string. Per-row map: `chore-37-probes/rows-all.json` (key, bucket, group, coverage, card file).

| bucket | rows | existing engine test names the ability | single-ability card with a move-driving test | probed in this item |
| --- | ---: | ---: | ---: | ---: |
| its condition is not met on the bare board | 206 | 117 | 18 | 71 |
| no check for this effect yet | 358 | 197 | 94 | 67 |
| the check does not build the board, target or trigger | 732 | 469 | 124 | 139 |
| a computed amount or modifier | 114 | 52 | 18 | 44 |
| a cost the check does not pay | 39 | 25 | 6 | 8 |
| other | 45 | 25 | 6 | 45 |
| waits on a choice the check does not make | 43 | 24 | 4 | 15 |
| a move was refused | 37 | 24 | 3 | 37 |
| **total** | **1574** | **933** | **273** | **426** |

"Existing engine test" means the card's own `.test.ts` on the stack is active (no `describe.skip`, at least one `it`/`test`), drives the engine through moves (play, quest, challenge, activate, sing, pass, bag resolution), and either names the ability or the card has a single ability. Those rows get verdict (b) with that test as the probe, subject to the stack card suite passing (checked at the stack gate). All refused and other rows are probed regardless.

### Groups (157)

| bucket | shape | rows | rows with an existing engine test |
| --- | --- | ---: | ---: |
| choice | choice | 43 | 28 |
| computed | computed | 3 | 2 |
| computed | computed cards-in-discard | 1 | 1 |
| computed | computed cards-in-hand | 5 | 1 |
| computed | computed cards-under-self | 11 | 1 |
| computed | computed characters-in-play | 5 | 3 |
| computed | computed clamp | 5 | 3 |
| computed | computed classification-character-count | 2 | 1 |
| computed | computed count | 2 | 0 |
| computed | computed DAMAGE_REMOVED | 2 | 2 |
| computed | computed damage-on-self | 4 | 1 |
| computed | computed damage-on-target | 2 | 2 |
| computed | computed difference | 6 | 4 |
| computed | computed DISCARDED_CARD_LORE | 1 | 1 |
| computed | computed filtered-count | 18 | 13 |
| computed | computed for-each | 6 | 3 |
| computed | computed items-in-play | 4 | 2 |
| computed | computed lore-lost | 2 | 2 |
| computed | computed lore-value-of | 3 | 3 |
| computed | computed other | 16 | 10 |
| computed | computed reducer | 1 | 1 |
| computed | computed source-attribute | 3 | 2 |
| computed | computed strength-of | 2 | 2 |
| computed | computed target-attribute | 1 | 1 |
| computed | computed trigger-amount | 4 | 4 |
| computed | computed trigger-target-attribute | 1 | 1 |
| computed | computed turn-metric | 1 | 1 |
| computed | computed willpower-of | 3 | 3 |
| condition | cond - | 108 | 62 |
| condition | cond a | 7 | 0 |
| condition | cond banished | 4 | 3 |
| condition | cond deal | 5 | 5 |
| condition | cond draw | 14 | 12 |
| condition | cond gain-lore | 24 | 19 |
| condition | cond gains | 21 | 15 |
| condition | cond itself | 5 | 5 |
| condition | cond lose-lore | 5 | 4 |
| condition | cond printed | 11 | 8 |
| condition | cond returned | 2 | 2 |
| cost | cost banishCharacter | 4 | 3 |
| cost | cost banishItem | 7 | 6 |
| cost | cost discardCards | 19 | 13 |
| cost | cost exertCharacters | 6 | 6 |
| cost | cost exertItems | 1 | 1 |
| cost | cost inkDrops | 2 | 2 |
| no-check | additional-inkwell | 1 | 1 |
| no-check | choice | 4 | 4 |
| no-check | conditional | 86 | 75 |
| no-check | cost-reduction | 2 | 2 |
| no-check | count | 1 | 0 |
| no-check | create-replacement-effect | 6 | 6 |
| no-check | create-triggered-ability | 8 | 8 |
| no-check | draw-until-hand-size | 3 | 3 |
| no-check | enable-play-from-discard | 2 | 0 |
| no-check | enable-play-from-under | 2 | 2 |
| no-check | for-each | 8 | 6 |
| no-check | gain-keywords | 1 | 0 |
| no-check | grant-ability | 31 | 23 |
| no-check | move-cards-from-under | 6 | 5 |
| no-check | move-to-location | 17 | 16 |
| no-check | name-a-card | 6 | 6 |
| no-check | optional | 5 | 4 |
| no-check | or | 1 | 1 |
| no-check | pay-cost | 19 | 17 |
| no-check | property-modification | 2 | 2 |
| no-check | put-on-top | 3 | 3 |
| no-check | put-under | 11 | 10 |
| no-check | reveal-and-route | 5 | 5 |
| no-check | reveal-hand | 18 | 18 |
| no-check | reveal-inkwell | 2 | 1 |
| no-check | reveal-top-card | 4 | 2 |
| no-check | reveal-tops-highest-cost-to-hand | 1 | 1 |
| no-check | reveal-until-match | 1 | 0 |
| no-check | search-deck | 9 | 6 |
| no-check | select-target | 15 | 11 |
| no-check | shuffle-into-deck | 19 | 12 |
| no-check | static additional-inkwell | 1 | 1 |
| no-check | static conditional | 2 | 2 |
| no-check | static cost-increase | 1 | 1 |
| no-check | static damage-source-stat-override | 1 | 1 |
| no-check | static grant-abilities-while-here | 6 | 6 |
| no-check | static grant-ability | 12 | 10 |
| no-check | static grant-discard-inkability | 1 | 0 |
| no-check | static grant-hand-inkability | 2 | 1 |
| no-check | static lose-keyword | 3 | 2 |
| no-check | static move-cost-reduction | 8 | 3 |
| no-check | static optional | 2 | 2 |
| no-check | static play-from-discard | 1 | 1 |
| no-check | static property-modification | 6 | 5 |
| no-check | static reveal-top-card | 2 | 0 |
| no-check | static self-play-condition | 4 | 2 |
| no-check | static sequence | 3 | 3 |
| no-check | static stat-floor | 1 | 1 |
| no-check | static suppress-ability | 1 | 0 |
| no-check | static win-condition-modification | 2 | 0 |
| not-built | discard setup | 17 | 14 |
| not-built | filter/target at-location | 4 | 2 |
| not-built | filter/target attribute | 5 | 4 |
| not-built | filter/target cards-under | 5 | 5 |
| not-built | filter/target challenge-role | 2 | 2 |
| not-built | filter/target challenged-this-turn | 1 | 1 |
| not-built | filter/target cost-comparison | 1 | 1 |
| not-built | filter/target has-keyword | 6 | 5 |
| not-built | filter/target ink-type | 3 | 1 |
| not-built | filter/target item | 3 | 3 |
| not-built | filter/target location | 14 | 9 |
| not-built | filter/target not | 3 | 2 |
| not-built | filter/target or | 4 | 2 |
| not-built | filter/target same-location-as-source | 21 | 10 |
| not-built | filter/target self | 13 | 12 |
| not-built | filter/target strength-comparison | 4 | 4 |
| not-built | filter/target undamaged | 1 | 1 |
| not-built | filter/target undefined | 36 | 28 |
| not-built | into-inkwell | 25 | 12 |
| not-built | look setup | 54 | 43 |
| not-built | not-built other | 160 | 131 |
| not-built | play setup | 31 | 26 |
| not-built | return setup | 25 | 23 |
| not-built | target ANOTHER_CHOSEN_CHARACTER | 1 | 1 |
| not-built | target ANOTHER_CHOSEN_CHARACTER_OF_YOURS | 1 | 1 |
| not-built | target CHARACTERS_HERE | 16 | 4 |
| not-built | target CHOSEN_CHARACTER_OR_LOCATION | 3 | 3 |
| not-built | target CHOSEN_DAMAGED_OPPOSING_CHARACTER | 1 | 1 |
| not-built | target CHOSEN_EXERTED_CHARACTER | 1 | 1 |
| not-built | target CHOSEN_ITEM_OR_LOCATION | 4 | 4 |
| not-built | target CHOSEN_OPPOSING_DAMAGED_CHARACTER | 2 | 2 |
| not-built | target TRIGGERING_CHARACTER | 2 | 2 |
| not-built | target YOUR_CHOSEN_CHARACTER | 3 | 3 |
| not-built | target YOUR_CHOSEN_DAMAGED_CHARACTER | 1 | 1 |
| not-built | target YOUR_EVASIVE_CHARACTERS | 1 | 1 |
| not-built | target YOUR_LOCATIONS | 2 | 1 |
| not-built | target YOUR_OTHER_SEVEN_DWARFS_CHARACTERS | 1 | 1 |
| not-built | target YOUR_PUPPY_CHARACTERS | 1 | 1 |
| not-built | trigger banish | 17 | 16 |
| not-built | trigger banish-in-challenge | 1 | 1 |
| not-built | trigger be-chosen | 4 | 4 |
| not-built | trigger boost | 1 | 1 |
| not-built | trigger challenged | 4 | 4 |
| not-built | trigger challenged-and-banished | 4 | 4 |
| not-built | trigger damage | 1 | 1 |
| not-built | trigger discard | 7 | 5 |
| not-built | trigger draw | 3 | 3 |
| not-built | trigger exert | 6 | 6 |
| not-built | trigger ink | 34 | 29 |
| not-built | trigger ink-drop-removed | 1 | 1 |
| not-built | trigger leave-discard | 2 | 2 |
| not-built | trigger leave-play | 8 | 8 |
| not-built | trigger move | 6 | 3 |
| not-built | trigger put-card-under | 7 | 7 |
| not-built | trigger ready | 2 | 2 |
| not-built | trigger remove-damage | 10 | 9 |
| not-built | trigger return-to-hand | 1 | 1 |
| not-built | trigger sing | 5 | 4 |
| not-built | trigger support | 1 | 1 |
| not-built | trigger-filter | 129 | 113 |
| other | other | 45 | 31 |
| refused | refused | 37 | 27 |

## Steps 2-4: probes

426 rows in 6 slices (`chore-37-probes/slice-N/rows.json`), one engine test per row through the real move path; verdicts in `slice-N/verdicts.json`. Results below.
