# Pin candidate handoff: ink/app-stack-2026-12-11 (26 rules fixes)

The app moves its pin only through its RULES.md "Moving the pin"; this repo never edits the app or its `tcg-engines/` checkout.

## Candidate

- **Full SHA:** `a95906d9b25c657117bc59f0e1731ed8ceb320b4`
- **Fork branch:** `DrMxrcy/tcg-engines` `ink/app-stack-2026-12-11` (pushed). Parent: `7c66366ebad97a81338194917670a0b1eb25cf29` (current app pin, FEAT-82 fast-rollout stack). Plus one style commit `58e48fdc9` (vp fmt on three test files).
- **Items in it** (stack commit; each is a `cherry-pick -x` of its own `fix/lorcana-<slug>` branch cut from upstream `6de59de1`, all pushed):
  - BUG-31 `76504801d`: "Choose one" activated abilities with a banish-this-item cost offer their banish mode (Hidden Trap, MegaBot)
  - BUG-39 `0a0c9b4a2`: mulligan (alterHand) shuffles, rejects duplicate ids and the other player's hand
  - BUG-40 `ad85e4b6c`: after-challenge bag starts with the active player after a "challenged" trigger
  - BUG-33 `f0c2f684d`: "{cost} — If X, Y" activated abilities usable while X is false (13 cards)
  - BUG-41 `c8de54146`: "until the start of your next turn" ends at the controller's next turn
  - BUG-43 `44ca321ae`: secondary "if" trigger conditions checked on resolution (CR 6.2.4)
  - BUG-42 `9fdc28c21`: temporary Resist/Challenger grants keep their own value and duration
  - BUG-45 `7c8bea1dd`: "during an opponent's turn" gates read the turn owner (Chief Bogo, Lilo)
  - BUG-46 `52186f4c7`: static cost increases are paid (Gantu - Experienced Enforcer)
  - BUG-44 `bd701e95c`: "if" conditions of Alistair Krei, Bucky, Lena Sabrewing, Ichabod Crane evaluated
  - BUG-48 `a55f49160`: move-cost reductions add up; Raksha once per turn
  - BUG-51 `11036e28a`: Marshmallow ready-limit counts characters only
  - BUG-49 `1cd961b7a`: Reckless pass-turn check reads derived keywords
  - BUG-50 `80b4a1eda`: Restoring Atlantis protects characters only
  - BUG-47 `acb3e2414`: "next [card] you play" reductions used up by every play of that card
  - BUG-52 `b313415c2`: Mr. Big reads the attacker's current strength
  - BUG-54 `1e28ef642`: ready Bodyguard binds attackers that can challenge ready characters
  - BUG-55 `198897590`: simultaneous lore wins go to the first player in turn order from the active player
  - BUG-79 `a0c58abcc`: "your next turn" delayed triggers fire on the controller's very next turn
  - BUG-53 `e4ad9b926`: can't-gain-lore honours its condition and blocks every lore source (Peter Pan - Never Land Prankster)
  - BUG-36 `361cdb51d`: Christopher Robin - Hunny Sage deck rule (engine validator; the app already enforces it)
  - BUG-78 `44677291f`: characters at 0 or less Willpower are banished
  - BUG-57 `6e2cd7040`: Raya - Guardian of the Dragon Gem targets and restriction (v0.1.2)
  - BUG-56 `772c287dc`: Chernabog - Creature of the Night exert + can't ready (v0.1.2)
  - BUG-58 `c1f69f515`: Honey Lemon - Chemical Genius pays 2 ink (v0.1.2)
  - BUG-59 `a95906d9b`: printed ink costs on Maui - Whale, Obscurosphere, Cobra Bubbles, Elsa - Fierce Protector (v0.1.2)
- **Upstream:** nothing sent.

## Suites (hp, docker node:24, bun)

| Suite | Previous pin 7c66366eb | Candidate a95906d9b |
|---|---|---|
| Cards | 10798 / 7 | 10881 / 7 |
| Engine | 1399 / 1 | 1448 / 1 |
| check-types (engine, cards) | 0 / 0 | 0 / 0 |

- Card failures (by name): the 7 environment-only `generate-legacy-card-map` tests, same as the baseline.
- Engine failures (by name): "normal match admission rejects additional seats while fixture setup stays separate" (#241), same as the baseline.
- Each fix branch was also run alone on upstream `6de59de1`: 0 new failures against 1371/2 engine and 10537/36 cards.

## Audit regression gate (CHORE-38, branch `ink/audit-suite` at `c66aac74c`)

- **Repro**, before the known-failures update: `repro: 240 tests, 144 pass, 44 known-fail, 49 fixed, 0 regression, 3 ignored`; the 49 FIXED lines all belong to items in this candidate. Two repros had harness bugs that the fixes exposed (BUG-78 x4 read derived Willpower after the banish; BUG-56 K1a never answered the opponent's choice); both are corrected on `ink/audit-suite`.
- **Repro**, after deleting the landed items' keys: `repro: 240 tests, 196 pass, 41 known-fail, 0 fixed, 0 regression, 3 ignored`. The 41 known failures are open v0.1.2/v0.1.3 items.
- **Fuzz** (seeds 2000-3199, 1,200 games): `fuzz: 1200 games (1200 with a baseline at 78dab91a0)`; `ends: {"winner":1144,"action-limit":9,"concede":47}` (baseline same seeds: winner 1142, concede 52, action-limit 6); `issues: {"snapshot-version-only":19,"action-limit":9,"concede":47}`; `same game as baseline: 72 / 1200` (expected: 26 rules fixes change play); `GATE: PASS (no new hard issue)`.
  - The first report said `GATE: FAIL` with 14 "new snapshot-divergence" seeds. Every one of the 19 divergences differs only in `G.staticEffectsVersion` (a cache counter, off by 1-2 after save/load); moves, results and all other state match. That is the known CHORE-75 issue, present at `78dab91a0` at the same rate (32 of 1,800 games; now 19 of 1,200) on other seeds, because the fixes changed which games reach it. `ink/audit-suite` `c9fbd2368` now reports a counter-only divergence as `snapshot-version-only` (counted, not failing); any other divergence path still fails the gate. Seeds: 2125, 2250, 2265, 2280, 2300, 2395, 2410, 2510, 2515, 2745, 2755, 2770, 2800, 2805, 2900, 2915, 2930, 3000, 3050.
  - Action-limit seeds (known bot loops BUG-73/BUG-76): 2129, 2310, 2524, 2553, 2662, 2808, 2826, 3046, 3166. Concessions (47) are BUG-72/BUG-77.

## For the app

- **APIs added or changed** (all additive):
  - `LorcanaCardMeta.temporaryKeywordGrants` (optional, BUG-42): per-grant temporary keyword values; projection reads it.
  - `MoveCostReductionEffect.oncePerTurn` (optional, BUG-48).
  - `CardFilter` gains `"played-this-turn"` (BUG-44); `EVALUATED_CONDITION_TYPES` exported from the testing entry.
  - `checkLoreWinCondition(G, turnOrder?)` takes an optional turn order (BUG-55).
- **Behaviour the app should know about:**
  - BUG-44: with `NODE_ENV=development` the engine now throws on an unknown condition type (dev only; a catalog test guards that every card's condition types are known). The app's dev server runs in development.
  - BUG-39: mulligan now shuffles, so a replay recorded before this pin diverges after a mulligan (RNG consumption changed).
  - BUG-78: a character at 0 or less Willpower is banished at once; no printed card applies -{W} today, so only a +{W} source leaving play reaches it with real cards.
  - BUG-33: abilities whose condition is false can now be activated (cost paid, no effect), as the rules allow; the bot may now pick them.
- **App workarounds this retires:** none (`known-wrong.ts` and `overlay/corrections.ts` are empty). Dalmatian Puppy - Tail Wagger is still listed by the app as "known-wrong: plays with no abilities"; the engine enforces its 99-copy rule already (BUG-36 ruling).
- **Audit:** CHORE-37 classified the app's 1,574 no-verdict abilities: 1,496 audit-harness gaps, 65 correct behaviour, 11 engine bugs (filed), 2 unprobed promo printings. See `2026-12-11-chore-37-app-handoff.md`.
- **Caveats (open, still for the app to live with):** BUG-43 follow-up (about 50-100 printed "if" abilities on mixed condition types still check at trigger time); BUG-47 paid plays from inkwell or deck ignore "next card" reductions; BUG-50 planner ignores temporary player restrictions; BUG-52 classification challenger filters read printed classifications; BUG-54 planner Bodyguard pre-filter; BUG-40 fresh-bag start player in general; BUG-55 ruling rests on an Archazia's Island set note (owner may want to confirm); BUG-56 in 3+ player games only the first opponent exerts; open v0.1.2/v0.1.3 bugs BUG-60..77, 80, 81, 83-87.
