# External audit triage (2026-12-20)

Source: a six-worker external research report (Antigravity CLI), run against ink/app 9950d3fd3. Its claims count as unverified until a failing test or an authoritative rule reproduces them.

## Taken into v0.5.0 (gaps in plan 144 / 147, checked in code)

- BUG-202: the trigger-restriction turn player is computed with modulo arithmetic and does not skip removed seats.
- BUG-203: a player who leaves during setup (choose-first-player, mulligan) stays in pendingMulligan and can still be chosen.
- BUG-204: the engine clock expiry (time-control.ts) ends a 3-4 player match.
- BUG-201, extended: 4 more temporary-effect window callers without seat context.

## Not a bug (recorded ruling)

- `LorcanaServerEngine.dispatch()` accepts manual* moves. Plan 195 ruling: in-process APIs are trusted; client messages are refused (FORBIDDEN / SERVER_ONLY).

## To triage after the v0.5.0 release (reproduce first, then file with `roadmap.py bug`)

- Fresh-bag resolver starts from the priority holder, not the turn owner; isDirectBagChooser lets a non-active player resolve before the active player's own triggers (CR 8.7.5-8.7.6). Can change 2-player order: needs the 2-player fuzz.
- Module-level caches (moveRegistryCache, printedReplacementCache) evict each other across concurrent matches; the replacement cache is keyed on stateID, so it may be stale within one move.
- Deck-out timing (CR 1.8.1.2): checked at end of turn rather than when a draw from an empty deck is attempted.
- Lethal banishment is sequential, not simultaneous, in lethal-damage-sweep.ts (CR 1.8.4).
- Triggers dropped at enqueue time by shouldSkipEffectWithNoValidTargets; intervening-if deferral covers only some condition types.
- StaticEffectRegistry pass order (modify-stat before grant-classification / gain-keyword).
- Competing replacement effects pick candidates[0] instead of asking the affected player (CR 7.7.6-7.7.8).
- Ward: lose-keyword, Locations, and skipWardExclusion on move-damage "from" targets. Vanish: printed only, not via the bag (CR 8.14). Move-cost reductions use Math.max.
- Donald Duck - Flustered Sorcerer (007/073) "opponents need 25 lore" with 3-4 seats; off-turn "each player" ordering.
- Bot with 3-4 seats: resolveOpponentId, challenge threat reads the wrong seat, target-priority scores seats 3-4 as 0; deck-profile ignores removed players.
- Hidden info: lorcana-agent serializes face-down inkwell cards; face-down Boost under-cards in views; default promoted bot uses oracle information.
- ISMCTS root ordering when iterations <= choices (see FEAT-183); cardIndex leak (BUG-187).
- Out of the engine scope (simulator UI, replay-cli, protocol payloads, packet animations): 2-seat assumptions. Report only; owners outside this roadmap.
- Architecture (session facade, engine-core unification, god files, DSL cleanup): ideas, not bugs.
- A committed CI fuzz gate: the gate runs on the test box through ink/audit-suite (FUZZ_SEATS / FUZZ_PRESET), not in upstream CI.
