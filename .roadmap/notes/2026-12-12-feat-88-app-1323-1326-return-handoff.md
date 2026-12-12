# tcg-engines → project-ink: headless sim speedups for #1323 / #1326 (FEAT-88 return handoff)

Date: 2026-12-12. From the engine roadmap item FEAT-88 (tcg-engines `ink/roadmap`), shipped in engine roadmap v0.1.1.

## Pin candidate

- **Full SHA: `fd9638fe821792103edb1994b5c3ec68e1b36d56`**
- Fork branch `DrMxrcy/tcg-engines` `ink/app-stack-2026-12-11` (fast-forwarded from the v0.1.1 candidate `a95906d9b`; FEAT-88 adds 6 commits on top). The same commits are on `feat/lorcana-headless-sim`.
- It supersedes `a95906d9b` as the pin candidate: everything in `.roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md` still applies.
- No pull request, nothing sent upstream, the app repo was not touched. Move the pin through RULES.md "Moving the pin".

## What you asked for, and what you get

| Ask | Delivered | Measured effect (hp, docker `--cpus 1`, real decks) |
|---|---|---|
| 1. headless-fast option, skip the per-move board projection (#1277) | `LorcanaEngineInit.headless: true`. Skips packet animations, history/undo bookkeeping and state broadcast. Separately, for every server: `getTurnNumber()` / `getWinner()` read the state directly instead of building a full board projection (fastRollout called them every step). | Small: −1 to −3% p50 for headless on top. The #1277 board summary was already gone at `7c66366eb` (built only when debug logging is on). Rules work (`processCommand`, 50–70% of move time) dominates. |
| 2. reuse a pre-parsed catalog + deck template across seeded games in a worker | `createLorcanaMatchTemplate({ cardCatalog, decks, matchRules?, headless? })`, then `template.createServer({ seed })` or `template.runGame({ seed, policy, ...fastRollout options, telemetry })`. Card definitions, cards maps and static resources are built once and shared (immutable). | Engine-side saving is within noise: per-game setup is ~7–10 ms, almost all seed-dependent rules work (shuffle, opening draws). The win is on your side: no catalog/deck hydration per game. |
| 3. compact per-game telemetry, no move-log walk | `runGame({ ..., telemetry: true })` returns `HeadlessGameTelemetry`. Also `createGameTelemetryCollector().attach(server)` on any server. | Collected from a game-event hook while the game runs; replaces `goldfish-rollout.ts` zone observation. |

Honest bottom line on speed: an end-to-end bot game is about the same speed as before. The biggest remaining win measured (~15–20%) is caching the static-effect registry rebuild per card projection (`buildStaticEffectRegistry` via `runtime-card-derived.ts`). That is shared rules caching code, so it is not in this change; ask if you want it as a separate engine item.

## API (exported from `@tcg/lorcana-engine`)

```ts
const template = createLorcanaMatchTemplate({
  cardCatalog,                                  // your memoized catalog
  decks: [{ playerId: "player1", cards: deckA }, { playerId: "player2", cards: deckB }],
  matchRules,                                   // optional
  headless: true,                               // default true
});

// one seeded bot-vs-bot game to the end, with telemetry
const { rollout, telemetry } = template.runGame({
  seed: "corpus-2026-12-12-17",                 // rules seed
  firstPlayer: "player1",                       // optional; default the choosing player
  rolloutSeed: "...",                           // optional; default seed
  policy: { kind: "strategy" },                 // any FastRolloutPolicy
  maxTurns, untilTurn, maxSteps, maxActionsPerTurn,
  telemetry: true,
});

// or a fresh server and your own loop
const server = template.createServer({ seed, goingFirst?, matchID?, gameID? });
const collector = createGameTelemetryCollector();
const detach = collector.attach(server);
/* ... play ... */
const summary = collector.summarize(endReason);
detach();

interface HeadlessGameTelemetry {
  winner?: PlayerId; totalTurns: number; endReason: FastRolloutStopReason;
  players: Record<PlayerId, {
    turn4Lore?: number; finalLore: number; inkStallTurns: number; ownTurns: number;
    cards: Record<definitionId, { seen: number; played: number; inked: number; deadInHand: number }>;
  }>;
}
```

New optional fields: `LorcanaEngineInit.headless`, `.staticResources`, `.reuseStaticResources`; `LorcanaServer.isHeadless()`, `LorcanaServer.onGameEvents(listener)` (also on `MatchRuntime`); `ServerEngineConfig.headless`, `.reuseStaticResources`. Exported types `LorcanaMatchTemplate*`, `GameTelemetryCollector`, `HeadlessGameTelemetry`, `HeadlessPlayerTelemetry`, `HeadlessCardTelemetry`. No existing signature changed; with none of the new options set, behaviour is the same as `a95906d9b`.

## Telemetry semantics

- `seen`: copies that entered the player's hand at least once (opening hand, mulligan redraws, draws, returned to hand). Once per copy.
- `played`: copies played from hand by any cost (ink, shift, sing, free plays from hand). A copy moved from hand straight into play also counts (covers a shifted character banished at once). Plays from discard/deck/under do not count.
- `inked`: copies put into the inkwell from hand.
- `deadInHand`: copies in hand at game end never played nor inked.
- Categories can overlap for a copy that comes back to hand (inked, bounced to hand, played). Each is <= `seen`.
- `turn4Lore`: lore right after the player's own 4th turn ended; absent if that turn never ended (a game won mid-turn does not end the turn).
- `inkStallTurns`: own turns that ended with nothing inked that turn while an inkable card was in hand.
- The summary names both players' cards: self-play sims only, never send it to a player. `FastRolloutResult` stays free of card identities.

## Caveats

- Headless servers have no undo, no turn-start checkpoint and an empty `getMoveHistory`; `undo` is refused with `UNDO_NOT_AVAILABLE`. Don't give a headless server a client transport.
- Games alive at the same time need distinct match ids (engine caches are keyed by it). Template games get unique ids by default; only pass `matchID` if you know it is unique.
- `loadLorcanaServerAuthoritativeState` has no headless parameter; restored servers are not headless.
- With the strategy policy some games stop `blocked` (known bot bugs BUG-72/77), headless or not.
- An `onGameEvents` listener that throws is logged and skipped; the command stands.

## Evidence (hp)

- Stack `fd9638fe8`: engine **1500 pass / 1 fail** (the #241 seat test), cards **10897 / 7** (`generate-legacy-card-map`, environment only), check-types 0 / 0. No new failure against `a95906d9b` (1448/1, 10881/7); +52 engine and +16 card tests.
- Equality tests: headless vs normal (10 mock seeds × 2 policies, 5 real-card seeds × 2 policies: same final state fingerprint, winner, turns, stateID); template vs fresh games (same fingerprints, interleaved games independent, resources built once); telemetry vs an independent zone-walk reference (mock and real cards, incl. shift banished at once, free play from hand, ink stalls > 0); telemetry does not change the game.
- CHORE-38 gates: repro 240 tests, 196 pass, 41 known-fail, **0 regression** (same as `a95906d9b`); fuzz 1,200 games **GATE PASS**, 47 concessions and the same 9 action-limit seeds as `a95906d9b`.
- Reviews: independent verifier on each step; findings fixed (undoable flag, opt-in static-resource reuse, shift-play counting, test timeouts, overlap invariant).
