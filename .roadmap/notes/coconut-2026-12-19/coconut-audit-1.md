# Coconut readiness audit 1 (Opus, static read at 5b8b5bed3, nothing run)

Paths relative to submodules/lorcana/packages/lorcana/.

## Multiplayer works
- setup admits >=2 players (lorcana-engine/src/runtime-game/definition.ts:76-85); definition.test.ts:68-81 (expects reject of 3 seats) is the baseline engine failure.
- Turn rotation via Object.keys(G.lore) order (runtime-moves/moves/turn/pass-turn.ts:483-493); test testing/additional-player-fixtures.test.ts:24-28.
- Hidden info per viewer (additional-player-fixtures.test.ts:15-21; runtime-game/project-board.ts:948-970).
- Lore win: all players in turn order from active (runtime-moves/state/game-state-check.ts:124-152; flow/runtime-flow-config.ts:279-288).
- Challenge: opposing = owner != controller (targeting/runtime/target-resolver.ts:403-404, 691-692).
- Until-start-of-next-turn computed for N (rules/effect-registry.ts:38-59).
- Harness: testing/lorcana-multiplayer-test-engine.ts:128,169 additionalPlayers.

## Gaps
- Mulligan order [chosen, ...rest] not turn order (runtime-moves/moves/setup/choose-who-goes-first.ts:42-48).
- Deck-out ends match, first other seat wins (pass-turn.ts:656-661, getOpponents :479-481).
- Concede ends match (moves/turn/concede.ts:37-44). Forfeit single winner (forfeit-game.ts:36-39). Fallback winner Object.keys(G.lore)[0] (runtime-flow-config.ts:270).
- No elimination concept anywhere.
- Single OPPONENT = seat 0: draw-effect.ts:46-47, lose-lore-effect.ts:46, gain-lore-effect.ts:48, mill-effect.ts:43, target-resolver.ts:1501-1503, resolve-variable-amount.ts:242-244. lorcana-types/src/targeting/enum-expansions.ts:461-462 maps OPPONENTS/EACH_OPPONENT to selector "opponent" ("engine is 1v1 only"). 67 card files use target "OPPONENT". No chosen-opponent selector (only CHOSEN_PLAYER, :465).
- Opponent counts/conditions sum all opponents (rules/condition-evaluator.ts:547-550); "each opposing player" cards (Waternoose 013/163) probably wrong.
- create-triggered-ability-effect.ts:63-67 calls resolveTemporaryEffectWindow without playerIds -> 2-player fallback (effect-registry.ts:44).
- Time control getOpponentId first other (core/runtime/time-control.ts:603-609); adapter skip/drop 1 opponent (lorcana-server-adapter/src/lorcana-server-engine.ts:148-187).
- Adapter 2 seats only (lorcana-engine-lifecycle.ts:30,37-51,120-123; shared/src/game-engine/types.ts:222-223,250-251 player1Id/player2Id).
- Bot one opponent (automation/strategy/common.ts:52-54, deck-profile.ts:1685, planner.ts:330); lore goal hard-coded 20 (common.ts:122).
- CR missing: 9.2.3 leave on deck-out with cards/effects removed; 7.7 bag entries of leaver cease; 1.8.1.3/2.3.3.3 last player wins; 2.3.3.4 concede continues game.

## Lore 25
matchRules.loreToWin (types/match-rules.ts:46; state/match-rules.ts:68-75,167-180; game-state-check.ts:128-133; lorcana-server.ts:96,139-142). Adapter does not forward matchRules (lorcana-engine-lifecycle.ts:52-62). Donald Duck - Flustered Sorcerer no-op at 25 (win-condition-effects.ts:88-90).

## Deck validation
lorcana-types/src/decks/validate-deck.ts:93-99 formats; fields :111-153; copy limit only per card cardCopyLimit (:301,:514). Needs format default copy 1, Coconut context (4 associated, 4 Pawpsicle — catalog spelling 002/items/169-pawpsicle.ts), must include Coconut ink, ban 7l9 (006/actions/093-bend-to-my-will.ts:5). validateDeckForFormat (:467) has no Coconut slot; LorcanaFormatId closed union.

## Coconut source
None. Zones deck|hand|play|discard|inkwell|limbo (zones/runtime-zone-config.ts:13). Statics only from play (rules/static-effect-registry.ts:213-215); triggers from play/hand/discard/inkwell (triggered-abilities/index.ts:99,1901); activated need card in play (activate-ability.ts:81,903-909). once-per-game type exists (lorcana-types/src/abilities/ability-types.ts:309) but not implemented; only once-per-turn (activate-ability.ts:116-138; pass-turn.ts:514). Player-level continuous effects only this-turn/until-next-turn (types/runtime-state.ts:76-89). Coconut names collide with normal printings.

## Per card class
Existing: Ariel (sing trigger, subject unverified), Pocahontas, Stitch, Robin Hood (+once-per-game), Ursula (singer-threshold; scan reads cardIndex play-card-rules.ts:599), Moana (additional-inkwell), Mufasa (+once-per-game), Nick Wilde (exactly-4 risk), Scar, Mr. Incredible (mostly), Tinker Bell (damage-source distinction unverified).
Small new: Donald (no ability-cost reduction), Dumbo (validateExertCost play-card-rules.ts:816-818), Winnie (no "without ability" filter), Sisu (per-target compare vs each opposing char), John Silver (chars-at-location relative to target), Snow White (permanent player flag).
New M: Mickey (grant Shift to cards in hand/deck/discard).

## Proposed items
MP-elim L; MP-mulligan S; MP-targets M+L; MP-conditions M; MP-adapter M; MP-bot S+M; FMT-coconut S-M; CC-1 source L; CC-2 M; CC-3 S each/Mickey M; CC-4 preset + headless 4p M.
Not verified: live 3-seat run; sing trigger subject; challenge vs ability damage; additional-inkwell read; opponent comparison in 3-4p.
