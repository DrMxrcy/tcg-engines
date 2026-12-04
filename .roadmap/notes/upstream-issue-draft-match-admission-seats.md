# DRAFT (not posted; needs owner OK): Lorcana engine test expects initializeMatchState to reject a third seat, but no guard exists

**Repo:** TheCardGoat/tcg-engines, at 6de59de1 (Public sync 2026-W41)

`packages/lorcana/lorcana-engine/src/runtime-game/definition.test.ts:68` "normal match admission rejects additional seats while fixture setup stays separate" calls `initializeMatchState({ config: lorcanaRuntimeConfig, players: [p1, p2, p3], ... })` and expects it to throw "exactly 2 players". It does not throw: `core/runtime/match-runtime.init.ts` `initializeMatchState` has no player-count check, and nothing in `lorcanaRuntimeConfig` rejects a third seat (the returned state carries `lore` and `inkDrops` for player_three).

The test reads like it was exported ahead of the guard (public sync). Questions:
1. Should normal (non-fixture) match admission reject any count other than 2? The Comprehensive Rules allow multiplayer games, so the intent matters.
2. Where should the guard live so the fixture path ("fixture setup stays separate") keeps working?

Repro: `bun test src/runtime-game/definition.test.ts` in lorcana-engine: 1 fail.

Downstream note: illumineer.ink always seats exactly two players, so this does not affect it.
