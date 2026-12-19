# BUG-112: app replays stored moves across engine pins (handoff note, 2026-12-19)

Engine-side finding for the illumineer.ink app. Read-only investigation of /Users/jp/Desktop/Dev/project-ink; nothing in the app was changed. Verified by a second, independent read (Sonnet verifier).

## What the app does
- Recovery loads the newest checkpoint (written when seq % 20 === 0 or at game over, `src/lib/socket/game/move-write.ts:131-134`) and re-dispatches the tail of stored moves through the current engine (`src/lib/engine/tcg/recovery.ts:1-24`, `replayTail` :274, `rebuildEngine` :367, `recoverEngine` :399). At most 19 moves replay.
- The checkpoint's `engineVersion` is `SNAPSHOT_VERSION` ("2.0.0", `game-snapshot.ts:24`), not the engine pin. `card-rules-digest.ts:1-22` fingerprints card definitions only, so engine-code changes (BUG-95/BUG-100 resolution order) are not detected.
- Restart after a pin move rebuilds live games on the new engine (`DEPLOY.md:821-852`); the only guard is "drain live games first" (:829). A refused replay marks the session unrebuildable (`session.ts:633-647`) and `endUnrebuildableGame` (`match.ts:323`) ends it with no result.
- Not covered by the drain: practice retry (`create-retry-game.ts:1-32`) and the review counterfactual (`counterfactual.ts:7-9`, :546) rebuild finished games recorded under any older pin.
- Safe: the replay viewer applies stored patches (`replay-steps.ts:24-31`); reopening a finished game (`finished-join.ts:318`) has an empty tail when a game-over checkpoint exists (unverified for forfeit/timeout endings).

## Engine evidence
Test `lorcana-engine/src/testing/each-player-replay-compat.test.ts` (branch `fix/lorcana-each-player-replay-compat`, also on ink/app): a move log recorded on upstream 6de59de1c with EACH_PLAYER return-random-from-inkwell and shuffle-into-deck replays identically when player one is active, but when player two is active every move is accepted and hands, inkwells and decks silently diverge. The old order cannot come back (CR 6.7.5 active-player-first is the rule), so the engine will not version this.

## Suggested app follow-up (the app's call)
Stamp the engine pin (ink/app SHA) on each checkpoint and treat a tail replay under a different pin like the existing `cards-changed` refusal, at least for retry and counterfactual; optionally write a fresh checkpoint before shutdown so restarts replay nothing.
