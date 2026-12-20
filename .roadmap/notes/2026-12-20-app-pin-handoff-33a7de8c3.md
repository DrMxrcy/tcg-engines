# Pin handoff for the app: 0036b8df8 -> 33a7de8c3 (engine v0.1.3 through v0.5.0)

Date: 2026-12-20. From the engine roadmap (tcg-engines, branch `ink/roadmap`) to illumineer.ink.
The app moves its own pin through its RULES.md "Moving the pin" and its merge queue. Nothing in the app repo was touched; app files were only read.

## The SHA

| | |
|---|---|
| App pin today (`.tcg-engines-pin`) | `0036b8df8275a332fb88efad4909208a51a0e3c5` (FEAT-90, pinned 2026-12-13 in app batch B8, #1363) |
| New pin | `33a7de8c3a3daa32119e9ee33cf23a9f78ba8c8d` |
| Branch | `ink/app` on DrMxrcy/tcg-engines (origin), pushed; the tip equals the SHA above |
| Relation | fast-forward: 0036b8df8 is an ancestor; 168 commits, 697 files, +34,967 / -4,019 |
| Engine versions covered | v0.1.3, v0.2.0, v0.3.0, v0.4.0, v0.5.0 (all released; full item list in `CHANGELOG.internal.md` on ink/roadmap) |

## Suite counts (fivem WSL box, bun; hp offline)

| | 0036b8df8 (old pin) | 33a7de8c3 (new pin) |
|---|---|---|
| Engine suite (lorcana-engine) | 1517 pass / 1 fail | 1767 pass / 1 fail |
| Card suite (lorcana-cards) | 10966 pass / 7 fail | 11820 pass / 7 fail |
| check-types (types, engine, cards) | clean | 0 / 0 / 0 errors |
| Server adapter tests | n/a | 45 pass / 0 fail |

No new failures. The same failures on both pins:

- Engine (1): `normal match admission rejects additional seats while fixture setup stays separate`
- Cards (7), all `generate-legacy-card-map`: `adds validated_by_llm to every row`, `falls back from legacy songs to new actions`, `maps the goofy example card and test paths`, `marks unresolved cards as missing instead of guessing`, `matches punctuation-drifted action filenames by card number`, `reads validated tests from checked audit inventory entries`, `sorts by normalized card name instead of numeric prefix`

These are the fivem numbers (7 + 1). RULES.md still names the older 29 card + 2 engine baseline from the hp box; if the app's `engine-suite-baseline.json` is on that baseline, re-record it on the new pin as part of the move.

Other gates on 33a7de8c3:
- 2-player bot fuzz, seeds 2000-2199: 0 of 200 games differ from the previous tip 9950d3fd3 (jsonl compare without fpHash and ms). Earlier versions: 1,200-game fuzz with 1,200 winners, 0 concessions, 0 action-limit since v0.1.3 (old pin: 46 concessions, 9 action-limit).
- 4-seat Pod fuzz 200/200 winners, 3-seat 300/300 winners; GATE: PASS on both.

## Must do in the app with this pin move

1. **Forfeit with 3-4 seats.** `ServerGameEngine.forfeit` takes an optional 4th argument `{ loserId }`. A clock or disconnect forfeit must pass the losing seat; without it a 3-4 player match still ends for `winnerId` (old behaviour). Two-player games are unchanged either way.
   The optional parameter is in the shared interface `submodules/agnostic-simulator/packages/shared/src/game-engine/types.ts:316`, the copy the app compiles against.
2. **Drain live games before the deploy.** The resolution order of "each player" effects changed to active player first (CR 6.7.6, v0.2.0 BUG-95/BUG-100). A stored move tail recorded on the old pin can replay to a different state with every move still accepted.
   - Practice retry and the review counterfactual also rebuild finished games recorded under older pins.
   - See `.roadmap/notes/2026-12-19-bug-112-replay-across-pins.md`: stamp the pin on checkpoints and refuse a tail replay under a different pin.
   - About 180 card definition files changed (174 modified, 6 added), so `card-rules-digest` will also flag games that hold those cards.
3. **Regenerate the ability manifest** (`evals/ability-manifest/outcomes-*.json`) and the engine ledger stamps. Effect shapes changed on many cards, mostly the opponent selectors and new multiplayer fields below.
4. **Typecheck against the new types.** An exhaustive `switch` over these unions will fail to compile until the new members are handled:
   - `Effect`: new `ExertInkwellEffect` (`"exert-inkwell"`) and `WinGameEffect` (`"win-game"`).
   - Player target selector: new `"each-opponent"`. `OPPONENTS` and `EACH_OPPONENT` now expand to `{ selector: "each-opponent" }` instead of `"opponent"`. Code that reads `selector === "opponent"` to mean "the opponent" (manifest, combo graph, hints) misses these cards.
   - New optional fields:
     - `ResourceCountCondition`, `ComparisonCondition` and `TargetQueryCondition` get `opponents?: "any" | "each" | "active"`.
     - `TargetQueryCondition` gets `countDistinctNames?`.
     - `ForEachOpponentEffect` gets `chosen?`.
     - `RevealInkwellEffect` gets `visibility?: "controller" | "all"`.
     - Scry destinations get `allOrNone?`.
     - `AbilityCost` gets `discardCardMinCost?`.
5. **Deck legality changes** (`LORCANA_FORMATS`, `validateDeckForLorcanaFormat`):
   - Core Constructed allows FAB through 014 (Hyperia City added) and bans only My Adventure Book (set13-106), per the official ban list in force since 2026-11-03.
   - Hiram Flaversham - Toymaker and Fortisphere are no longer banned in Core.
   - Infinity adds 014 and still bans Hiram.
   - Saved decks can change legality; ranked checks follow.

## Behaviour the app will see (check the UI and masks)

- **playerView redaction (v0.5.0, plan 190).**
  - `filterMatchView` (used by `playerView`) now redacts hidden card data from `G` for every viewer who is not a judge: the bag, pending effects, hidden-source trigger registrations and hidden ids in composite keys.
  - Until now it returned `G` unfiltered.
  - If the app reads fields from a player's `playerView` `G` that belong to hidden cards, they are gone; read them from the server or judge view.
- **Projections (v0.1.3, v0.4.0).**
  - Non-chooser projections no longer carry another player's private selection.
  - Engine-internal `eventSnapshot` fields (`zonesAtTrigger`, `subjectStateAtPlay`) are stripped from projected `pendingEffects` and bag payloads.
  - `LorcanaProjectedBoardView` and `chooserId` are unchanged. The app's own board-masks stay as defence in depth.
- **Reveal windows.**
  - Search-deck reveals are public (CR 6.1.14.1).
  - "Look at an opponent's hand" (Diablo - Maleficent's Spy, Dolores Madrigal - Hears Everything) is private.
  - Every reveal window now expires: deck reveals, revealed hands, public inkwell reveals, and a card that leaves the hand or inkwell it was revealed in.
  - If the app shows "known cards in the opponent's hand", it has to remember them itself.
- **Manual debug moves (plan 195).**
  - `manual*` moves (`manualSetLore`, `manualSetInkDrops`, `manualShuffleDeck`, ...) are refused when they come from a client connection.
  - The server's own `manual*` methods and in-process `dispatch()` still run (as judge).
  - Admin tools that send them as a player move need the server path.
- **Concede (plan 193).** Concede is rejected unless the acting player concedes for themselves; a client can no longer concede for another seat.
- **Legal-move list.**
  - `getAvailableMoves` lists alternative-cost plays (Belle - Apprentice Inventor, Scrooge McDuck - Resourceful Miser, Hand-in-the-Box - Sid's Toy) only when the play is valid.
  - Songs singable thanks to a sing-cost boost are listed.
  - The exert-items alternative cost is no longer hidden when more than 4 ready items are in play.
- **Bot.**
  - No concessions or action-limit loops in the fuzz.
  - Respects the match lore goal (Pack Rush, multiplayer presets).
  - Quests with ready Adventurous characters.
  - Stops looping between free locations.
- **Rules fixes the player will notice.** About 60 card-rules fixes across the five versions (rulings for King Louie, Madam Mim, Lucifer, Beast, Lucky, Sheriff of Nottingham, Teeth and Ambitions, Gramma Tala, Mickey Mouse - Trumpeter; Under the Sea ordering; Shift entry damage; and more). The full list is in `CHANGELOG.internal.md` v0.1.3 to v0.5.0.
- **New cards in the catalog**, under the new export `@tcg/lorcana-cards/cards/promo`. Neither card is in the old pin.
  - Oswald - Unpredictable Rabbit (D23 #0).
  - Hades - Dark Usurper (promo folder `c3-028`; illegal in every format).

## Multiplayer (new; the app opts in)

- **Server adapter** (`@tcg/lorcana-server-adapter`). New exports:
  - `LORCANA_MAX_SEATS` (4), `lorcanaCreateServerEngine`, `lorcanaRestoreEngine`, `resolveLorcanaSeatIds`.
  - The types `LorcanaServerEngineCreateInput` and `LorcanaServerEngineRestoreContext`.
- **Creating and restoring a match.**
  - Create accepts `playerIds` (2-4, in turn order, starting with `player1Id` and `player2Id`), `matchRules` and `preset: "pod"`.
  - Restore needs `playerIds` for a 3-4 seat game.
  - A 2-player caller passes the old shape unchanged.
  - Game 1 without a chooser now draws the first player uniformly among the seats; with 2 seats that is the same coin flip.
- **Pod preset**:
  - 3-4 seats, Core or Infinity decks, 20 lore.
  - A random starting player taken from the seed; nobody chooses first.
  - Engine exports: `LORCANA_POD_PRESET`, `isLorcanaPodDeckFormat`, `pickLorcanaPodStartingPlayer`, `validateLorcanaPodSeats`.
- **Opponent-timeout skip**: only the seat holding priority can be skipped. In 3-4 seats a third seat may hold priority; the new refusal reason is `within_limit`.
- **Leaving the game.**
  - A player who concedes, decks out, forfeits with a `loserId`, or times out leaves; the game goes on until one player is left.
  - A player can leave during setup too (choose first player, mulligan).
  - The engine's own clock-expiry handlers do the same, but no host calls them today.
- **Rulings for the owner to confirm (engine decided, rules silent):**
  - The first-player choice passes to the left when the chooser leaves during setup (203).
  - An own-turn concede still runs end of turn for the others (144).
- **Known gap (v0.6.0, BUG-205):** concede during setup is refused, although CR 2.3.3.4 allows it at any time.

## New optional engine exports (no action needed)

- **Headless telemetry**: lore and ink per turn, the first turn a player reaches 20, removal records (`HeadlessRemovalKind`, `HeadlessRemovalRecord`).
- **Mulligan callback for headless games**: `FastRolloutMulligan*` types.
- **Bot deck profile**: `DECK_AWARE_COLOR_PAIR_IDS`, `getAutomatedActionOpeningPlan`, `getAutomatedActionCardRoles`, `AutomatedActionDeckRoleTag`.
- **ISMCTS policy**: `chooseIsmctsMove`, `Ismcts*` types, `FastRolloutIsmctsPolicy`. Opt-in and seeded.

## App workarounds this pin retires

- `src/lib/engine/cards/known-wrong.ts`: empty since #1084, nothing to drop. Its pin-stamp test will want the new SHA.
- `src/lib/engine/cards/overlay/corrections.ts`: empty, nothing to drop.

## Replies to the app's handoffs

- **Handoff 3** (11 community reports): per-card verdicts in `.roadmap/notes/app-handoff-3/verdicts.md`. All are in this pin, with a regression test each.
  - Real bugs found and fixed: BUG-161 (Metamorphosis shifted Anna - Soothing Sister with no card having left a discard) and BUG-162 (Toulouse with 3+ players).
  - No overlay entry needed.
- **Handoff 2**:
  - Telemetry, mulligan, bot roles and ISMCTS shipped in v0.4.0 (exports above).
  - Play-rate verification (CHORE-184): the top 25 are done. **Ranks 26-50 are still needed from the app.**

## Steps for the app's pin move (its RULES.md wins)

1. Read this note; open a pin-move branch in the app (the app's own process).
2. Point `.tcg-engines-pin` at `33a7de8c3a3daa32119e9ee33cf23a9f78ba8c8d`; install per the app's rules (never `pnpm install` inside the engine checkout).
3. Fix typecheck fallout (item 4 above), add `{ loserId }` to clock and disconnect forfeits, and update the known-wrong pin stamp.
4. Re-record the suite baseline (7 card + 1 engine on fivem), then regenerate the ability manifest and ledger.
5. Check the masks and UI against the "Behaviour" list: playerView, reveal windows, manual moves, concede.
6. Ship through the merge queue, and drain live games before the deploy.
