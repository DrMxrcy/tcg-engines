# Format Coconut — engine architecture design (Task B)

Pinned to `ink/app` tip **5b8b5bed3**. All paths below are relative to
`submodules/lorcana/packages/lorcana/` unless they start with `lorcana-engine/src/core` etc.
(`E` = `lorcana-engine/src`, `T` = `lorcana-types/src`). Read-only design; nothing was run.

> **Audit-1 status:** `/private/tmp/claude-501/s/499472963678/scratchpad/coconut-audit-1.md` is 18 bytes and
> contains only the text `(see agent output)`. There was nothing to verify or refute; this design is
> built from source only. Treat every audit-1 claim relayed elsewhere as **unverified**.

---

## 0. What already exists (verified) — do not rebuild

| Capability | Evidence | Coconut relevance |
|---|---|---|
| N-seat setup | `E/runtime-game/definition.ts:76-85` passes `players.slice(2)`; `E/types/runtime-state.ts:718-787` seeds lore/turns for all ids | 3-4 seats boot today |
| Lore goal as match rule | `E/types/match-rules.ts:39-63`, `E/runtime-moves/state/match-rules.ts:68-75,164-179`, read by `E/runtime-moves/state/game-state-check.ts:124-138` | **25 lore = `matchRules.loreToWin: 25`**, no new code |
| Simultaneous lore win in turn order from active player | `game-state-check.ts:140-152`, flow `E/flow/runtime-flow-config.ts:279-282` | OK, needs "skip left players" only |
| Seat-order rotation | `E/runtime-moves/moves/turn/pass-turn.ts:483-493` (but uses `Object.keys(G.lore)` order, not `ctx.playerIds`) | must change for departures |
| "until start of your next turn" counts seats | `E/rules/effect-registry.ts:38-59,105-109` | correct for N seats; departure-safe only with the slot scheme in §1.3 |
| for-each-opponent iteration w/ serialized cursor | `E/runtime-moves/resolution/action-effects/for-each-opponent-effect.ts:59-132` | OK; needs left-player filter at :79 |
| Bag passing in seat order (CR 7.7.4) | `E/triggered-abilities/index.ts:2506-2534` | OK once seats are filtered |
| Per-ability `sourceZones` for triggers/statics | `T/abilities/ability-types.ts:260,400`; `E/triggered-abilities/index.ts:99,473-492,564-568,1895-1932`; `E/rules/static-effect-registry.ts:1241-1247,1282-1288` | the hook a "command" zone plugs into |
| Multi-seat test fixtures | `E/testing/lorcana-multiplayer-test-engine.ts:128,169,333-345,581` (`additionalPlayers`) | 3-4 seat tests are possible now (the Hyperia note "fixes two player seats", `docs/card-audits/hyperia-audit-status.md:72`, is stale) |
| Pack Rush match-rules plumbing (input → validate → `G.matchRules` → boardSetup wrapper) | `E/runtime-game/definition.ts:177-211`, `E/lorcana-server.ts:96,138-146` | template for Coconut setup |
| `once-per-game` restriction **type** | `T/abilities/ability-types.ts:309` | type only — **no engine support** (no reader in `E`) |

Not existing (verified gaps): player elimination of any kind (no hit for eliminat/leftGame/hasLeft in `E`);
concede/deck-out/time-loss all end the whole game (§1.1); `EACH_OPPONENT`/`OPPONENTS` collapse to the first
opponent in the shared target DSL (§3.1); a zone for out-of-play ability sources.

---

## 1. Player leaves the game (CR 1.8.1.3, 2.3.3.3-4, 7.7, 9.2.3)

### 1.1 Today's behaviour (all whole-game endings)

| Path | Site | Today |
|---|---|---|
| Concede | `E/runtime-moves/moves/turn/concede.ts:16-19,37-44` | `winner = Object.keys(G.lore).find(p => p !== playerId)` → ends the match for everyone; with 4 seats the "winner" is just the first other key |
| Deck-out at end of turn | `pass-turn.ts:654-664` | `endGame({ winner: getOpponents(ctx, loser)[0] })` (`getOpponents` :479-481 = `Object.keys(G.lore)`) |
| Server forfeit | `E/runtime-moves/moves/turn/forfeit-game.ts:15-40` | takes a single `winnerId` |
| Clock loss | `E/core/runtime/time-control.ts:454-464` + `getOpponentId` :603-609 | `winner` = first other key of `time.players`; mutates state outside the move system (not replayable); no callers inside `packages/` (consumer-called) |
| Window expiry | `time-control.ts:428-448` | sets `gameEnded` with **no winner** (pre-existing bug) |
| Flow end fallback | `runtime-flow-config.ts:266-273` | `winner ?? Object.keys(G.lore)[0]` |

### 1.2 State model (decision)

* **Seats stay.** `ctx.playerIds` (`E/core/runtime/types.ts:48-49`) is never shrunk: zone registry keys
  (`E/core/runtime/zone-registry.ts:13-35`, built at ≥10 call sites from `ctx.playerIds`), `G.lore` keys,
  `turnsCompletedByPlayer`, time-control players and the projection all key on it.
* **New field `ctx.status.leftPlayerIds?: string[]`** (add to `CtxStatus`, `E/core/runtime/types.ts:61-77`),
  departure order = placement (last left = 2nd place when the game ends). **Absent until the first departure**
  → a match nobody leaves (every 2-player match) serializes byte-identically. Reason/turn go to the log entry
  (`lorcana.outcome.playerLeft`, PUBLIC) and optionally `G.departures?: {playerId, reason, turn}[]`.
* **Two seat views in the framework snapshot** (`E/core/runtime/match-runtime.utils.ts:47-69`,
  type `E/core/runtime/match-runtime.types.ts:162`):
  * `playerIds` → **active seats** = `ctx.playerIds` minus `leftPlayerIds`. Return **the same array
    reference** when `leftPlayerIds` is absent/empty (the registry cache compares by reference,
    `E/rules/static-effect-registry-cache.ts:158`).
  * new `seatIds` → full `ctx.playerIds` (always), for turn arithmetic only.
  * Why filter the snapshot rather than patch call sites: `framework.state.playerIds` has **105** reads in
    `E` (opponent lists, each-player loops, bag order, trigger scanning, target candidates, condition counts,
    lethal sweep). With the filter, all enumeration sites exclude a departed player for free; only the
    ~12 turn-arithmetic sites (§1.3) must switch to `seatIds`.
  * The raw-state paths that bypass the snapshot must use a shared helper `getActiveSeatIds(state)`:
    `E/rules/condition-context.ts:172`, `E/rules/derived-state.ts:116,290-299` (`getProjectionPlayerIds`,
    used by `static-effect-registry.ts:699`), `E/runtime-moves/effects/continuous-effects.ts:103,112`,
    `E/runtime-moves/rules/static-ability-utils.ts:522-540,1803`, `E/rules/static-effect-registry-cache.ts:217`.

### 1.3 Turn rotation: slot-numbered turns (no window remapping)

Problem: every duration is stored as absolute turn numbers (`expiresAtTurn`/`startsAtTurn` in card meta,
`G.temporaryPlayerRestrictions`, `G.continuousEffects`, `G.replacementEffects`, trigger registrations,
play-from permissions, pending cost reductions). `resolveEffectWindow` computes "until the start of your next
turn" as `turn + seatsUntilController - 1` (`effect-registry.ts:105-109`). If a seat is simply dropped from
the rotation, windows created before the departure end one turn late (example: A,B,C,D; C plays Pete on turn
t → expires t+3; D concedes during t; with contiguous numbering A=t+1, B=t+2, C=t+3 → Pete still applies during
C's own turn — violates CR 3.2.1.3 / 9.2.3).

**Decision: keep one turn-number slot per seat, including departed seats.** `advanceTurnToNextPlayer` walks
`seatIds` from the previous player, skips departed seats, and calls `status.incrementTurn(k)` where k = seats
advanced (API exists: `E/core/runtime/match-runtime.framework-api.ts:142`, `match-runtime.types.ts:223`).
Then every stored window stays correct with **zero remapping**, provided window math uses full `seatIds`:

* C leaves (Pete example, CR 9.2.3): C's slot t+4 is skipped, Pete expired after t+3 → "ends before the next
  player in turn order begins their turn" exactly as the CR example says.
* D leaves before its turn: D's slot t+1 skipped, A=t+2, B=t+3, C=t+4 → Pete ends before C's turn. Correct.
* New window after a departure (A on t, seats A,B,C(left),D): `4-1` → t+3 = D's turn; A's next is t+4. Correct.

Cost: `turnNumber` in the projection jumps (t → t+2). Document it; the app can show its own counter.
`shouldSkipDrawStepForPlayer` (`pass-turn.ts:410-418`, `turn===1 && otp`) is unaffected.

Sites that must read **`seatIds`** (full) instead of active seats:
* `resolveEffectWindow` callers passing `playerIds`: `.../action-effects/gain-keyword-effect.ts:77`,
  `grant-ability-effect.ts:82`, `lose-keyword-effect.ts:63`, `modify-stat-effect.ts:87`,
  `property-modification-effect.ts:69`, `restriction-effect.ts:66,125`, `ready-effect.ts:81`,
  `play-card-effect.ts:1276`, `create-triggered-ability-effect.ts:64`, `continuous-effects.ts:324-328` (via
  `derivePlayerIdsFromState` :110-122). Simplest: make `countTurnsUntilControllerTurn`
  (`effect-registry.ts:38-59`) take `seatIds` explicitly and have all callers pass `framework.state.seatIds`.
* `E/triggered-abilities/index.ts:169-195` `resolveTurnPlayerForTriggerRestrictions`: today OTP +
  total-completed-turns % seats. Breaks after any departure. Change to prefer `status.turnOwnerId`
  (like `E/core/runtime/turn-owner.ts:26-30`), keep the fallback for old states.
* `turn-owner.ts:37-57` fallback: switch to `(otpIndex + turn - 1) % seatIds.length` over full seats (exact under
  slot numbering) — only reached when `turnOwnerId` is missing.
* `pass-turn.ts:483-493`: replace `Object.keys(ctx.G.lore)` with `seatIds`; skip `leftPlayerIds`;
  `incrementTurn(k)`. Keep `incrementTurn()` (k=1) when no departures → identical.

Pre-existing N-seat defects found on the way (not departure-specific, affect Coconut 3-4p):
* `effect-registry.ts:90-104` "their-next-turn" = turn+1/turn+2 (2-player assumption).
* `E/runtime-game/lorcanaPacketAnimations.ts:842-856` turn-change animation picks next player as
  "the other of two" and labels sides `playerOne/playerTwo`.

### 1.4 `removePlayerFromGame(ctx, playerId, reason)` — one function, called from every departure path

New file `E/runtime-moves/state/player-departure.ts`. Precondition: player not already left, game not ended.

1. **Last-standing check first.** `remaining = activeSeats − {playerId}`. If `remaining.length === 1` →
   `endGame({ winner: remaining[0], reason })` and stop (CR 1.8.1.3 / 2.3.3.3). This is the only branch a
   2-player match can reach, and it yields the same winner as today.
2. Append to `status.leftPlayerIds`; mark an undo barrier `"player-left"` (add to `UndoBarrierReason`,
   `E/core/runtime/match-runtime.types.ts:197-208`) because hidden zones move.
3. **Cards (CR 9.2.3 "all of that player's cards … removed").** Move every card **owned** by the player from
   `deck, hand, play, discard, inkwell, limbo, command` (fixed zone order, in-zone index order → deterministic)
   into a new zone `removed` (`visibility: "secret"`, ownerScoped, lazy — §2.4). Use a silent bulk move (no
   zone-change trigger events) pending rules Q3. Cards under a removed card (`meta.cardsUnder`,
   `stackParentId`) go with it. Other players' characters whose `meta.atLocationId` points at a removed location:
   clear `atLocationId`. Removed player's characters at others' locations: removed with them.
4. **Bag (CR 7.7, 9.2.3).** `G.triggeredAbilities.bag.items` drop `controllerId === p`; drop
   `pendingEvents[].triggerCandidates` with that controller; clear `bag.lastResolvedPlayerId` if it was p.
   Drop `registrations` with `controllerId === p` (floating and delayed triggers are not "generated static
   effects").
5. **Pending effects.** Drop `G.pendingEffects` with `controllerId === p`. For entries with `chooserId === p`
   but another controller: re-resolve with p's cards gone (usually zero candidates → resolves empty); if
   candidates remain (choice among someone else's cards) → rules Q4. Clear `ctx.priority.pendingChoice` if
   `playerID === p`; if p held priority → hand it to the turn owner.
   `for-each-opponent-effect.ts:66-80`: the cursor restore uses `eventSnapshot.opponentIterationPlayerIds`
   (full list captured at start) — intersect with active seats at :79.
6. **Effects ON the player:** delete `G.temporaryPlayerRestrictions.{restrictionsByPlayer,startsByPlayer,
   payloadsByPlayer}[p]`, `G.playFromDiscardPermissions.permissionsByPlayer[p]`,
   `G.playFromUnderPermissions.permissionsByPlayer[p]`, `G.turnMetadata.pendingCostReductionsByPlayer[p]`.
7. **Effects BY the player on others: keep** until their stated duration (CR 9.2.3 + Pete example). Verify
   per store that nothing silently ends them when the source card leaves: payloads with
   `activeWhileSourceInPlay` (`E/types/runtime-state.ts:227,241,256`) end — correct only for "while in play"
   effects; `cleanupDanglingTargetEffects` (`continuous-effects.ts:428-444`) drops by **target**, fine.
   Replacement registrations by p: keep those whose target is another player's in-play card (rules Q5).
8. **Re-derive:** `invalidateStaticEffects`, `sweepLethalDamageInPlay` (others' Willpower can drop when p's
   auras vanish → banishes → triggers to the bag), recompute `G.loreToWin`
   (`E/runtime-moves/effects/win-condition-effects.ts:50-118` — make its three `Object.keys(ctx.G.lore)`
   loops at :86,:97,:107 skip left players).
9. **If p was the turn owner:** set `G.pendingTurnTransition = {previousPlayer: p, stage: "advance-turn"}` and
   run `continuePendingTurnTransition` (no end-of-turn phase, no deck-out check for p; rules Q2). If a turn
   transition for p was already in flight (deck-out path), it continues at "advance-turn".
10. Log `lorcana.outcome.playerLeft {playerId, reason, placement}` PUBLIC (add to log contracts:
    `E/types/log-messages.ts`, `E/i18n/log-translation-contract.ts`).

### 1.5 Departure entry points

| Entry | Change |
|---|---|
| Deck-out (`pass-turn.ts:654-664`) | if `activeSeats.length >= 3` → `removePlayerFromGame(p,"deck-out")`, then continue at "advance-turn" (:666-671). Else keep the current `endGame` block **unchanged** (2-player identical). Also `stopTurnTransitionForGameEnd` :585-589 → `checkLoreWinCondition` must skip left players. |
| Concede (`concede.ts`) | validate :16-19: reject left players (`INVALID_PLAYER`). execute: if `activeSeats.length <= 2` → existing body (winner = the other *active* seat; equal to today when nobody left). Else `removePlayerFromGame(p,"concede")`. `available` :47 → false for left players. Keep `ignorePriority`. |
| Server forfeit | keep `forfeitGame(winnerId)` as-is (2-player API). Add serverOnly `forfeitPlayer {playerId, reason}` with the concede branching; add to every `validMoves` list in `runtime-flow-config.ts:43,64,82-98,194-208,216-238,246-260`; register move metadata (`E/move-metadata-registry.ts`), params (`E/types/runtime-move-params.ts`), `LorcanaServer` method beside `forfeitGame` (`E/lorcana-server.ts:350`). |
| Clock loss | `handleReserveExpiry` (`time-control.ts:454-464`) is outside the move log → not replayable and 2-player-only. Document: with ≥3 active seats the consumer must issue `forfeitPlayer`; make `handleReserveExpiry` throw (or return a "needs-forfeit" signal) when `activeSeats >= 3`. On departure set `time.players[p]` paused/out. |
| Pre-game (chooseFirstPlayer / mulligan) | remove p from `status.pendingMulligan`; if p is `choosingFirstPlayer` pass the choice to the next seat; if p was already chosen `otp` → rules Q10. Same last-standing rule. |
| Flow fallback `runtime-flow-config.ts:270` | `winner ?? last active seat` instead of `Object.keys(G.lore)[0]`. |

### 1.6 Lore-win and deck-out checks

* `checkLoreWinCondition` (`game-state-check.ts:124-152`): add `excludedPlayerIds` (or read
  `leftPlayerIds` from the turn-order arg); `playersInTurnOrder` :140-152 must not re-append left players from
  `Object.keys(G.lore)` (:146-148). Flow call :279-282 passes `state.ctx.playerIds` → pass active seats.
* Deck-out stays per turn owner (only the active player can deck out, CR 1.8.1.2).
* 1.8.1.3 last-standing is evaluated inside `removePlayerFromGame` (only departures can create it).

### 1.7 Projection, view filter, bot, undo, replay

* **Board** (`E/types/projected-board.ts:127-153`, `E/runtime-game/project-board.ts:948-983`): keep
  `playerOrder` = all seats and `players` for all seats (left player renders with frozen lore, empty zones);
  add `leftPlayerIds?: PlayerId[]` (omit when empty). Timer view :318 unchanged.
* **View filter**: `removed` is secret → no card identities leak (hand/deck stay hidden). No other change.
* **Bot/planner**: every "opponents = playerOrder minus me" must use active seats: `E/automation/planner.ts:977,980,
  1096-1097,1975,2921,2974`, `E/automation/strategy/common.ts:53`, `E/automation/decision-trace.ts:46`,
  `E/automation/deck-profile.ts:1333`, `E/lorcana-engine-base.ts:3895-3903,4004-4005`. `headless-match.ts`
  must stop scheduling a left seat.
* **Undo**: barrier from step 2 makes the departure command non-undoable (`match-runtime.commands.ts:326`
  `undoable: !undo.hasBarrier()`); the server clears stacks on non-undoable commands
  (`E/core/engine/server-engine.ts:909-910`).
* **Replay / save-restore**: departures happen only inside moves (`concede`, `passTurn` transition,
  `forfeitPlayer`) and state carries `leftPlayerIds` → deterministic replays, no RNG involved. The clock path
  is the only non-move mutation (see 1.5).

### 1.8 2-player byte-identity contract

Must stay byte-identical for any match where nobody leaves and for every 2-seat match:
* `ctx.status` has no `leftPlayerIds` key; framework `playerIds === ctx.playerIds` (same reference) and
  `seatIds === ctx.playerIds`.
* `advanceTurnToNextPlayer` order: `seatIds` equals `Object.keys(G.lore)` order today because both come from
  `players` order (`definition.ts:81-85`, `runtime-state.ts:723-726`) — assert this in a test before switching.
* `incrementTurn()` by 1; concede/deck-out/forfeit keep today's `endGame` payloads (winner, reason strings).
* No new zone state for 2-player Standard (§2.4 lazy zones).
* Gate: departure code is only entered with ≥3 active seats; the last-standing branch produces today's result.
Prove with: existing card suite + engine suite counts (29 + 2 baseline) and a state-hash test that replays a
fixed 2-player seed before/after and compares `JSON.stringify(state)`.

---

## 2. Coconut ability source (per-player, out of play)

### 2.1 Requirements extracted from the 18 cards (`coconut-cards.txt`)

| Kind | Cards | Engine primitive needed |
|---|---|---|
| Static | Donald (Boost costs 1 less), Ursula (+1/+2 cost for singing), Moana (extra ink, conditional), Dumbo ({E} abilities the turn played), Mickey (Shift 2 to Mickey cards in hand/deck/discard), Sisu (quest the turn played if S > each opposing), John Silver (location Resist per character there), Scar (first Ally each turn costs 1 less) | static registry sources outside play; cost-reduction; singer value; additional-inkwell; drying bypass; **non-play targets** (Mickey) |
| Triggered | Ariel (Princess sings), Winnie (play char w/o ability, pay 1 to draw), Mr. Incredible (play Super), Tinker Bell (your other abilities/actions damage opposing char) | trigger scan of a non-play zone |
| Activated, once per turn | Pocahontas, Stitch, Nick Wilde | activateAbility from a non-play card, no exert, "during your turn" |
| Activated, once per game | Robin Hood, Mufasa (5 {I}), Snow White | **new**: game-lifetime usage counter |
| Deck-building | all (4 copies of associated card), Nick Wilde (4 Pawbsicle) | validator, not runtime |

Must **not** see the Coconut: anything counting/targeting "your characters", "in play", names
(Moana "if you have a Moana … in play", Stitch "a character named Stitch in play", Snow White counts "a Snow
White … in hand, discard and in play", Ursula "characters named Ursula"), opposing effects (banish, damage,
"chosen character"), deck/hand/discard counts, and `turn-metrics`.

### 2.2 Options compared

| Concern | (a) New zone `command` + real card instance | (b) Player-level registry, no card | (c) Hidden in-play card |
|---|---|---|---|
| Static registry | add command cards to the 6 **source** loops (`static-effect-registry.ts:227,288,542,701,906,1008`), keep the 13 **target** loops (:255,339,391,440,485,593,769,808,957,1057,1180,1307,1353) on `inPlayIds` | needs synthetic `sourceId` (`MaterializedStaticEffect.sourceId: CardInstanceId`, :61-72) and a second source iterator | free — it is in play |
| Separate play-only scanners | `play-card-rules.ts:600-603` (singer grants), `turn-action-ink.ts:77-78` (additional ink), `static-ability-utils.ts:1075-1078` (restriction scan): add command | same sites, but against a non-card list | free |
| Triggers | `TriggerSourceZone` + normalizer (`triggered-abilities/index.ts:99,473-492`), scan buckets :1878-1889,:1901; `sourceZones:["command"]` on the ability | candidates require `sourceId`/`cardPlayed.cardId` (:570-586) → synthetic ids everywhere | free |
| Activated | `activate-ability.ts:77-82,903-909` accept command; enumerations `lorcana-engine-base.ts:5253`, `planner.ts:2688-2696` | new move or fake cardId | free |
| Usage tracking | card meta, as for every ability (`activate-ability.ts:128-139,1255-1266`) + new game-lifetime field | new G map | card meta |
| Logs / i18n / attribution | card name + `sourceDefinitionId` work unchanged | new log shape | unchanged |
| Must-not-see list (§2.1) | **free**: nothing scans `command`; target `zones` never include it | free | **every** play scan sees it: Moana/Stitch/Snow White/Ursula name checks, "your characters" counts, opponents can target/banish it → dozens of exclusions |
| Save/restore, replay, view | zone state + cardIndex already serialized; public zone = revealed to all | new G field | hidden-zone hacks |
| Determinism | no RNG | no RNG | no RNG |
| 2-player identity | lazy zone (§2.4) → identical | identical | identical |

**Recommendation: (a).** The engine's whole ability pipeline is card-instance-keyed (sourceId, definition
lookup, controller from `cardIndex`, bag entries, logs). A real instance in its own public zone reuses all
of it, and the "must not see" requirement is satisfied by construction because every target/count path
enumerates explicit zones. (c) inverts that and needs an exclusion in every play scan; (b) needs a parallel
synthetic-source path through registry, triggers, bag and logs.

### 2.3 Card definition

* New card type, not `character`: Lorcast types them `["Character"]`, cost 0, no S/W/L
  (`lorcana-cards/data/inputs/lorcast-input.json:151567-151604`). Keeping `cardType: "character"` would make
  any future zone-agnostic `cardType === "character"` check pick them up. Add `"coconut"` to
  `CARD_TYPES` (`T/cards/card-types.ts:22-23`) **or** a separate `CoconutCard` interface outside the
  `LorcanaCardDefinition` union with `cardType: "coconut"`, `associatedCardId`, `inkType`, `abilities`.
  Prefer the separate interface: `CARD_TYPES` has 15 references and `LorcanaCardType` drives the target DSL
  (`T/targeting/lorcana-target-dsl.ts:103`); a union member forces every exhaustive switch to handle it.
* Per-card files in upstream style under `lorcana-cards/src/cards/coconut/` (+ `.i18n.ts`), exported from a
  separate `coconutCards` map so normal deck lists/catalog consumers are unchanged; the match's
  `cardCatalog` must include the chosen definitions.
* Nick Wilde's Pawbsicle permission: new `DeckConstructionRule` variant (`T/cards/card-types.ts:46-58`).

### 2.4 Zone `command` (and `removed` from §1.4)

* `E/zones/runtime-zone-config.ts:13,18-102,107-109`: add `command` (`visibility: "public"`,
  `ordered: false`, `ownerScoped: true`, `faceDown: false`) and `removed` (secret, faceDown).
* **Lazy zones for byte-identity:** add `lazyInit?: boolean` to `ZoneRuntimeDef` (`E/core/runtime/types.ts:114-122`)
  and skip such zones in `initializeZoneStateFromRegistry` (`zone-registry.ts:37-46`, called from
  `match-runtime.init.ts:61-71`). Zone ops already create on write and read `|| []`
  (`E/core/runtime/zone-operations.ts:121,210-214`). Declaring the zones in the static constant keeps every
  registry consumer consistent (client `E/lorcana-client.ts:54`, projection `project-board.ts:168,938`,
  playerView `definition.ts:136`, test engine `lorcana-multiplayer-test-engine.ts:813`) without per-match
  config. Verify `resolveZoneIdFromRegistry` and view-filter tolerate a registry zone with no state entry.
* Projection: `LorcanaBoardZoneId` (`projected-board.ts:63`) add `"command"`; player board (:83-98) add
  `command: LorcanaProjectedCardId[]` (optional → old clients unaffected); `projectPlayerBoard` emits it.

### 2.5 Site-by-site change list (option a)

1. **Types** — `sourceZones` union add `"command"`: `T/abilities/ability-types.ts:260,400`,
   `T/abilities/effect-types/control-flow.ts:392`, `E/types/runtime-state.ts:364`,
   `E/runtime-moves/resolution/action-effects/create-triggered-ability-effect.ts:14`. Target-DSL zone unions
   must **not** gain it.
2. **Static registry** (`E/rules/static-effect-registry.ts`): at :213-215 build
   `sourceIds = inPlayIds ∪ commandIds` (command = cards whose `zoneKey` starts `command:`); switch the six
   source loops to `sourceIds`; for each ability require `(ability.sourceZones ?? ["play"])` to include the
   source's zone (today only :1241-1247 and :1282-1288 check, and they hard-code `"play"`). Pre-pass
   suppression (:227-275) — a Coconut is never a suppression target (targets stay `inPlayIds`).
3. **Play-only scanners** — add command with the same sourceZones rule: `E/runtime-moves/rules/play-card-rules.ts:600-603`
   (Singer grants; needed for Ursula if modelled as a sing-value static), `E/runtime-moves/state/turn-action-ink.ts:77-78`
   (Moana), `E/runtime-moves/rules/static-ability-utils.ts:1075-1078`. Leave `derived-state.ts:604-607` and
   `win-condition-effects.ts:57-62` (no Coconut needs them).
4. **Triggers** (`E/triggered-abilities/index.ts`): `TriggerSourceZone` :99; `normalizeTriggerSourceZone`
   :473-492; `getPrintedTriggerScanZones` :1878-1889 add `"command"` to start/end/after-challenge buckets;
   default bucket :1901. `collectTriggeredCandidatesFromCard` :494-714 already limits granted/Support to play.
   Controller = the scanning seat (:1903,:1924) = owner. "Tinker Bell: your *other* abilities" → filter on
   `sourceId !== tinkerBellId` and on ability source, not on damage source card only.
5. **Activated** (`E/runtime-moves/moves/abilities/activate-ability.ts`): `getControlledCardsInPlay`
   :77-82 → "controlled ability sources" = play ∪ command for `currentPlayer`; error text :905-907 unchanged
   for play cards. Usage: keep per-turn :116-139; add `activatedAbilityGameUses?: Record<string, number>` to
   `LorcanaCardMeta` (`E/types/runtime-state.ts:613-615`) read when `restrictions` contains
   `once-per-game`, written beside :1255-1266, **never** cleared (`clearActivatedAbilityUsageMeta`
   `pass-turn.ts:200-212` only clears per-turn fields). "during-turn: your" restriction: validate it (no reader
   today — grep shows only the type). Discovery: `lorcana-engine-base.ts:5253` iterate
   `playerBoard.play ∪ playerBoard.command`; options :5384 unchanged. Planner: `planner.ts:2688-2696` append
   the actor's command cards. Available-move UI type needs no change (`E/available-moves.ts:36-43`).
6. **Cost hooks**: Scar → registry `cost-reduction` (:1238-1278) needs a "first X you play this turn"
   qualifier (check against `turnMetadata.cardsPlayedThisTurn`); Donald → new cost-reduction target for the
   synthetic Boost activated ability (`static-ability-utils.ts:1644-1660`, paid in `activate-ability.ts`).
7. **Gaps not solved by the zone** (separate items): Mickey needs static grants to cards in hand/deck/discard
   (registry targets are `inPlayIds` only); Snow White "+2 {L} for the rest of the game" needs a player-scoped
   permanent generated static (rules Q8 decides whether later characters are included); Sisu needs a
   "strength greater than every opposing character" filter; Dumbo needs a drying bypass for exert-cost
   activations.

### 2.6 Match-setup input and validation

`LorcanaMatchRulesInput` (`E/types/match-rules.ts:39-51`) gains
`coconut?: { cards: Readonly<Record<PlayerId, string>> }` — value = a **card instance id present in
`cardsMaps` and owned by that player** (same contract as `startingInkwell.source:"card-ids"`, :23-29).
* `normalizeLorcanaMatchRules` (`match-rules.ts:50-87`): store `rules.format = "coconut"` and default
  `loreToWin = 25` when `coconut` is set and `loreToWin` is not (explicit value wins).
  `LorcanaMatchRules` (:59-63) gains `format?: "coconut"`. The instance ids are public (zone is public) but need
  not be stored in `G`; boardSetup places them once.
* `validateCoconutRule(rule, playerIds, owners, catalog)` called from `withLorcanaMatchRules`
  (`definition.ts:177-211`) next to `validateStartingInkwellRule`: every seat has exactly one entry; no unknown
  players; instance owned by that player (`owners`); its definition is a Coconut; ≥3 players recommended
  (warn, don't throw: 2-player Coconut is legal per the beta? rules Q); same Coconut for two players → rules Q7.
  Deck legality (60+, ≤3 inks incl. Coconut's, 4× associated, others 1×, Pawbsicle, banned Bend to My Will) belongs
  in `T/decks/validate-deck.ts` as `LorcanaFormatId "coconut"` (needs `defaultMaxCopies` and per-card
  allowances; today's format config assumes the 4-copy rule, :105-143) and the server adapter
  (`lorcana-server-adapter/src/deck-format-legality.ts`), not in match init.
* boardSetup wrapper (like `placeStartingInkwell`, `definition.ts:198-208`, `match-rules.ts:181-194`): after
  the base boardSetup, take each Coconut instance out of `deck:<p>`, reindex the deck, push to
  `command:<p>`, set `cardIndex` (`zoneKey, ownerID, controllerID`), bump summaries. Base boardSetup stays
  untouched → non-Coconut matches identical. (RNG: the deck was shuffled with the Coconut in it; deterministic
  for a seed, but a Coconut match and the same deck without Coconut shuffle differently — acceptable.)
* Restore: `lorcana-server.ts:138-146` skips match rules on `_skipInitialization`; command contents come back
  with zone state.

---

## 3. Chosen-opponent / each-opponent selectors

### 3.1 Current state (verified)

* `T/targeting/enum-expansions.ts:457-467` `PLAYER_TARGET_EXPANSIONS`: `OPPONENTS` and `EACH_OPPONENT` →
  `{selector:"opponent"}` (comment "engine is 1v1 only"); resolver gives `[opponents[0]]`
  (`E/targeting/runtime/target-resolver.ts:1501-1503`). An `"each-opponent"` selector already exists
  (:1504-1506, active-first order per CR 9.2.2) but no enum maps to it.
* `CHOSEN_OPPONENT` is defined as a **card** expansion (`enum-expansions.ts:370-374`,
  `{selector:"chosen", count:1, owner:"any"}`, no zones) and is absent from player expansions; 0 cards use it.
* Cards encode "chosen opponent" two ways: `{selector:"chosen", count:1, excludeSelf:true}` (Chemical Reaction,
  `lorcana-cards/src/cards/014/actions/099-chemical-reaction.ts:63`, audited in 3 seats) and plain
  `"OPPONENT"` (Ursula – Deceiver, `.../003/characters/090-ursula-deceiver.ts:51,56` → first opponent only).
  Card data counts at 5b8b5bed3 (excl. tests/i18n): `"OPPONENT"` 123, `"EACH_OPPONENT"` 85, `"OPPONENTS"` 11,
  `"CHOSEN_PLAYER"` 13, `"for-each-opponent"` 12, `owner:"opponent"` 208; ~44 files print "chosen opponent".
* Effect-local resolvers that bypass the DSL: `lose-lore-effect.ts:45-49` (OPPONENT→first, EACH/OPPONENTS→all,
  correct), similar switches in `draw-effect.ts:35`, `gain-lore-effect.ts:35`, `gain-ink-drop-effect.ts:39`,
  `mill-effect.ts:31`, `discard-effect.ts:278` (first-opponent fallback).
* `chosenBy:"opponent"` = first opponent: `selection-context.ts:236-240`, `composed-effect-resolver.ts:977-982`
  (and :1206). `playerIdForScope("opponent")` = first opponent: `E/rules/condition-evaluator.ts:302-313`.
  Variable amounts: controller `"opponent"` = first opponent, otherwise sum (`resolve-variable-amount.ts:239-247`).
* Prompt candidates honour `excludeSelf` (`selection-context.ts:425-434`) and will drop left players once the
  snapshot is filtered (§1.2).

### 3.2 Design

1. `PLAYER_TARGET_EXPANSIONS`: `EACH_OPPONENT`, `OPPONENTS` → `{selector:"each-opponent"}`;
   add `CHOSEN_OPPONENT: {selector:"chosen", count:1, excludeSelf:true}`; remove `CHOSEN_OPPONENT` from the
   card expansions (:370-374) — 0 users. 2-player result is identical (one opponent either way).
2. Bare `"OPPONENT"`: keep 2-player semantics; in ≥3 active seats it is ambiguous. Card-data audit: map each of
   the 123 uses by printed text — "each opponent" → `EACH_OPPONENT`, "chosen opponent" → `CHOSEN_OPPONENT`.
   Add a support-probe rule (`E/support-probe/`) that flags `"OPPONENT"` on cards whose text says "each" or
   "chosen", and a runtime trace warning when `"opponent"` resolves with ≥3 active seats.
3. `chosenBy: "opponent"` and `playerIdForScope("opponent")`: for multi-seat, the iterated/selected opponent
   must come from context (`eventSnapshot.iteratedOpponentId` already exists for for-each-opponent,
   `for-each-opponent-effect.ts:97,138`); otherwise require an explicit `CHOSEN_OPPONENT` step first.
4. Conditions over opponents: add an explicit aggregate to opponent-scoped conditions and amounts:
   `opponents: "any" | "each" | "sum" | "max"` (default keeps today's first-opponent behaviour only for 2 seats,
   where all four coincide). Examples: "if an opponent has more lore than you" = any; "each opposing character"
   (Sisu) = compare against max strength over all opponents' characters; "for each opponent" counts =
   `opponent-count` (`condition-evaluator.ts:1404-1411`, already active-seat-correct after §1.2).
5. Owner filters `owner:"opponent"` already cover all opponents (`target-resolver.ts:395-409`,
   `resolve-variable-amount.ts:146-165`) — Robin Hood "each opposing character" works as-is.

---

## 4. Risks

* **Snapshot filter blast radius** (§1.2): 105 reads change meaning after a departure. Mis-classifying a
  turn-arithmetic read as enumeration (or vice versa) gives wrong windows. Mitigation: `seatIds` only in the listed
  sites + a 4-seat departure test matrix (leaver before/after the controller, leaver = active player, Pete example).
* **Slot numbering** makes `turnNumber` non-contiguous after a departure; any consumer that treats it as
  "rounds × seats" or computes "previous turn = turn-1" (`replacement-effects.ts:792` ledger pruning is safe) breaks.
* **Registry cache** keys on `ctx.playerIds` reference (`static-effect-registry-cache.ts:158,217`): a filtered
  copy per snapshot would defeat the cache; memoize the active list per state.
* **Silent removal vs triggers** (Q3) and **pending choices of a leaver** (Q4) are the most likely deadlock
  sources (a disconnected player's pending choice must never block the table).
* **Command zone in every match's registry** (lazy init must really keep 2-player state identical; verify view
  filter and `resolveZoneIdFromRegistry` with absent state keys).
* **Clock path** mutates state outside moves; multiplayer clock loss is not replayable until it goes through
  `forfeitPlayer`.
* Pre-existing N-seat defects that Coconut will expose: "their-next-turn" math, `EACH_OPPONENT` collapse, first-
  opponent defaults in `chosenBy`/conditions/amounts, turn-change animation, `resolveTurnPlayerForTriggerRestrictions`.
* Upstream: a new zone, a new card interface and snapshot semantics are large public-contract changes (app
  imports `LorcanaProjectedBoardView`, zone ids). Upstream acceptance unknown; keep each as its own branch.

## 5. Rules questions this design depends on

1. Q1 Concede / clock loss / disconnect in multiplayer = "leave the game" with 9.2.3 cleanup? (CR 9.2.3 names only
   deck-out; the Pete example says "loses or leaves".) Coconut beta rules say only "normal multiplayer rules".
2. Q2 Active player leaves mid-turn: does the turn "end" (do other players' end-of-turn triggers fire, does a
   deck-out check happen) or does the next seat start immediately?
3. Q3 Removal of the leaver's cards: does it fire other players' "leaves play"/"banished" style triggers? (Design:
   silent.)
4. Q4 A pending choice that belongs to the leaver but chooses among another player's cards — skip, or who chooses?
5. Q5 Which "effects" of the leaver persist: statics with duration (yes, 9.2.3); replacement effects, floating and
   delayed triggers, play-from permissions they granted to others?
6. Q6 Are Coconut abilities activated abilities for rules purposes (interaction with "whenever you use an
   activated ability", ability suppression, Dumbo), usable only in your Main Phase, and is the Coconut a "card"
   that can be chosen/counted by anything? Is "Once during your turn" = once per turn?
7. Q7 May two players pick the same Coconut? Is a 2-player Coconut game legal?
8. Q8 Snow White "+2 {L} for the rest of the game": does it apply to characters played later (Restoring Atlantis
   example, CR line ~834) or only to characters in play at resolution (Kida example, ~838)?
9. Q9 "Chosen by an opponent" / bare "opponent" wording in multi-seat: who picks which opponent?
10. Q10 Pre-game departure (during mulligan / first-player choice).
11. Q11 "their next turn" (`effect-registry.ts:90-104`) in 3-4 seats — confirm it means that player's next turn.
12. Q12 Tinker Bell "your other abilities or actions": does Tinker's own triggered damage count (loop)?
