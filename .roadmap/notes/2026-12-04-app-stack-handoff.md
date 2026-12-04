# App stack 2026-12-04: pin candidate with today's Lorcana fixes

Branch `ink/app-stack-2026-12-04` (local, not pushed), head `869d53356` = current app pin `febf86cc6` + 11 cherry-picked fixes, all applied cleanly:

| Item | Fix branch commit | Stack commit | App-side retirement |
|---|---|---|---|
| BUG-5 once-per-turn stale tests | baab0c555 | 8a8398d29 | none (tests only) |
| BUG-19 scry planner filtered looks | 5ca0d2ca1 | 94ef51318 | see 2026-12-04-bug19 note |
| BUG-10 ink drops pay a trigger's pay-cost | 96791a533 | e1a4b2bef | known-wrong `set14-185` Arthur |
| BUG-9 Gigi Alert definition | 05c82201e | eca8b4eac | known-wrong `set11-189` Gigi |
| BUG-11 Anna pays before choosing | fcbae1e2c | 56f14ef87 | correction `set5-85` |
| BUG-12 Iago Reckless duration | bc56a8d38 | 00e20794d | correction `set1-80` |
| BUG-12 Rapunzel cant-quest duration | 99c38b92f | 75d77b100 | correction `set8-101` |
| BUG-12 Gazelle Evasive duration | 9349fdccf | 400a5feb8 | correction `set6-88` |
| BUG-8 Leaning Tower exactly four | 6a1ba8de8 | cd40cd00c | known-wrong `set14-101` |
| BUG-29 one-or-more singers once per song | e135ce19d | 75b1e84d0 | none |
| BUG-20 Pocahontas PD1 promo cost 1 | e7faa1583 | 869d53356 | none |

## Suites on the stack (hp, bun, node:24 docker)
- cards: 10585 pass / 32 fail; engine: 1390 pass / 2 fail; engine and cards check-types exit 0.
- Against the 6de59de1c baseline failure lists: 0 new failures; 4 gone (Alma Sing Together; Bruno once-per-turn; Tod and Tod Enchanted third trigger).
- So the app's 29 named card failures drop to 25 with this pin (the 7 `generate-legacy-card-map` failures only appear in this test environment).

## For the app
- Move the pin only through RULES.md "Moving the pin" and the app's merge queue; hand over this SHA once it is on the fork.
- Retire after the pin: 3 known-wrong entries (set14-185, set11-189, set14-101) and all 4 overlay corrections (set5-85, set1-80, set8-101, set6-88).
- Known evidence-test notes: Arthur's app test asserts a drop count that is 1 both before and after (see the BUG-10 note); Gigi's test flips.
- Not yet pushed: the app can only fetch it once the branch is on `origin` (owner OK needed).
