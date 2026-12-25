/**
 * Lorcana Server Runtime
 *
 * Authoritative server-side wrapper around MatchRuntime.
 * All move helpers require explicit player identity.
 */

import {
  type CardCatalog,
  type CommandEnvelope,
  type CommandResult,
  type EngineMoveValidationResult,
  type MatchRuntimeConfig,
  type MatchStaticResources,
  type Player,
  type PlayerId,
  type PublishedGameEvent,
  ServerEngine,
  type ServerEngineConfig,
  createCardsMapsFromStaticResources,
} from "#core";
import type {
  BagEffectEntry,
  LorcanaMatchState,
  LorcanaCard,
  LorcanaG,
  PendingActionEffect,
  LorcanaProjectedBoardView,
  LorcanaMatchRulesInput,
  LorcanaRuntimeMoveInputs,
} from "./types";

import { LorcanaEngineBase } from "./lorcana-engine-base";
import type {
  LorcanaServerAuthoritativeSnapshot,
  LorcanaUndoStackEntrySnapshot,
} from "./serialization";
import { resolveServerCurrentActor } from "./automation/actor-resolution";
import { createAutomatedActionRepeatedStateTracker } from "./automation/deadlock";
import { computeAutomatedActionStateFingerprint } from "./automation/decision-trace";
import {
  enumerateAutomatedActionsWithAdapter,
  takeAutomatedActionWithAdapter,
} from "./automation/planner";
import { buildAutomatedActionDeckPlanningMetadata } from "./automation/deck-profile";
import { resolveAutomatedActionStrategyOption } from "./automation/strategy-registry";
import {
  runFastRollout,
  type FastRolloutOptions,
  type FastRolloutResult,
} from "./automation/fast-rollout";
import { createIsmctsRolloutPolicy } from "./automation/ismcts-policy";
import type { AutomatedActionCandidate } from "./automation/types";
import type {
  AutomatedActionEnumerationOptions,
  AutomatedActionEnumerationResult,
  AutomatedActionExecutionOptions,
  AutomatedActionExecutionResult,
  AutomatedActionTraceSink,
  AutomatedActionStrategyOption,
} from "./automation";
import { lorcanaRuntimeConfig, withLorcanaMatchRules } from "./runtime-game";
import { type LorcanaCardsMaps } from "./engine-initialization";

export type LorcanaEngineDeckEntry = {
  cardId: string;
  qty: number;
  cardName?: string;
};

export type LorcanaEnginePlayerInfo = {
  player: Player;
  deck: LorcanaEngineDeckEntry[];
};

export type LorcanaEngineInit = {
  /** Internal setup injection used by the fixture harness. */
  _fixtureSetup?: MatchRuntimeConfig["setup"];
  seed: string;
  instanceIdPrefix?: string;
  matchID?: string;
  gameID?: string;
  goingFirst: PlayerId;
  cardCatalog: CardCatalog;
  players: Player[];
  cardsMaps: LorcanaCardsMaps;
  capturePatches?: boolean;
  timeControl?: import("#core").TimeControlConfig;
  /** Skip game initialization — used for deserialization fast path. */
  _skipInitialization?: boolean;
  /**
   * Match-level rule options (opening hand size, lore to win, empty-deck rule,
   * starting inkwell), e.g. Pack Rush (CR 10.2). Omitted: the normal game.
   * Applied when the match is created; a restored match keeps the rules it was
   * created with (they are part of its state), so omit them when restoring.
   */
  matchRules?: LorcanaMatchRulesInput;
  /**
   * Headless simulation mode for bot-vs-bot games and rollouts with no
   * connected clients: moves skip packet animations, the state/move history,
   * the undo stack, turn-start checkpoints and the transport broadcast. Undo is
   * never available (`canUndo` is false, `undo` returns UNDO_NOT_AVAILABLE)
   * and `getMoveHistory` stays empty. Rules outcomes are identical to a normal
   * server. Omitted: the normal server.
   */
  headless?: boolean;
  /** See ServerEngineConfig.trustedConnections. Omitted: connections get only what they may see. */
  trustedConnections?: boolean;
  /**
   * Prebuilt static resources for exactly these `cardsMaps` and
   * `cardCatalog`, used by this server as given. The match runtime still
   * rebuilds its own copy unless `reuseStaticResources` is set. Omitted:
   * built from `cardsMaps` and `cardCatalog`.
   */
  staticResources?: MatchStaticResources;
  /**
   * Opt-in: the match runtime uses `staticResources` as given (same refs)
   * instead of rebuilding them from their cards maps. They are immutable, so
   * many servers for the same decks can share one instance (see
   * `createLorcanaMatchTemplate`). Ignored without `staticResources`.
   * Omitted: rebuilt, as before.
   */
  reuseStaticResources?: boolean;
};

export class LorcanaServer extends LorcanaEngineBase {
  engine: ServerEngine;
  readonly #headless: boolean;
  #automatedActionBlockedStateTracker = createAutomatedActionRepeatedStateTracker();

  constructor(init: LorcanaEngineInit) {
    super(init);
    this.#headless = init.headless ?? false;
    const staticResources = this.getResolvedStaticResources();

    const baseRuntimeConfig: MatchRuntimeConfig = {
      ...(lorcanaRuntimeConfig as unknown as MatchRuntimeConfig),
      ...(init._fixtureSetup ? { setup: init._fixtureSetup } : {}),
      timeControl: init.timeControl,
    };
    const runtimeConfig =
      init.matchRules && !init._skipInitialization
        ? withLorcanaMatchRules(
            baseRuntimeConfig,
            init.matchRules,
            init.players.map((player) => player.id),
            createCardsMapsFromStaticResources(staticResources).owners,
          )
        : baseRuntimeConfig;

    const serverEngineConfig: ServerEngineConfig = {
      runtimeConfig,
      players: init.players,
      seed: init.seed,
      gameID: init.gameID,
      matchID: init.matchID,
      staticResources: staticResources,
      capturePatches: init.capturePatches,
      debugMode: false,
      choosingFirstPlayer: init.goingFirst,
      _skipInitialization: init._skipInitialization,
      ...(this.#headless ? { headless: true } : {}),
      trustedConnections: init.trustedConnections,
      ...(init.staticResources && init.reuseStaticResources === true
        ? { reuseStaticResources: true }
        : {}),
      shouldPostProcessClientCommand: (_playerId, command) => {
        const moveId = command.move as keyof LorcanaRuntimeMoveInputs & string;
        const input = command.input as LorcanaRuntimeMoveInputs[typeof moveId];
        return !this.shouldSkipImmediateAutoBagDrain(moveId, input);
      },
      postProcessClientCommand: (runtime, playerId) =>
        this.drainDeterministicBagEffectsInRuntime(runtime, playerId),
      onStateTransition: () => this.#automatedActionBlockedStateTracker.clear(),
    };

    this.engine = new ServerEngine(serverEngineConfig);
  }

  getClientPlayerId(): string | undefined {
    return undefined;
  }

  /** True when this server was created with `headless: true`. */
  isHeadless(): boolean {
    return this.#headless;
  }

  /** Reads the authoritative status directly (same value as `getBoard().turnNumber`). */
  override getTurnNumber(): number {
    return this.engine.getState().ctx.status.turn ?? 0;
  }

  /** Reads the authoritative status directly (same value as `getBoard().winner`). */
  override getWinner(): PlayerId | undefined {
    const winner = this.engine.getState().ctx.status.winner;
    return typeof winner === "string" ? (winner as PlayerId) : undefined;
  }

  /**
   * Published game-event and move-log counts before a command. Headless servers
   * read the lengths without copying both arrays (same values).
   */
  #publishedCounts(runtime: ReturnType<ServerEngine["getRuntime"]>): {
    gameEvents: number;
    moveLogs: number;
  } {
    if (this.#headless) {
      const snapshot = runtime.createRuntimeSnapshot();
      return {
        gameEvents: snapshot.publishedGameEventsLength,
        moveLogs: snapshot.moveLogHistoryLength,
      };
    }
    return {
      gameEvents: runtime.getPublishedGameEvents().length,
      moveLogs: runtime.getMoveLogHistory().length,
    };
  }

  acceptConnection(playerId: string, transport: import("#core").InMemoryTransport): void {
    this.engine.acceptConnection(playerId, transport);
  }

  getConnectedPlayerIds(): string[] {
    return this.engine.getConnectedPlayerIds();
  }

  onStateUpdate(handler: (stateID: number) => void): () => void {
    return this.engine.onStateUpdate(handler);
  }

  /**
   * Observe every successful command's published game events and the state
   * after it (including automatic bag resolution). Opt-in; returns an
   * unsubscribe function. See `createGameTelemetryCollector`.
   */
  onGameEvents(
    listener: (events: readonly PublishedGameEvent[], state: LorcanaMatchState) => void,
  ): () => void {
    type RuntimeListener = Parameters<ReturnType<ServerEngine["getRuntime"]>["onGameEvents"]>[0];
    return this.engine.getRuntime().onGameEvents(listener as unknown as RuntimeListener);
  }

  getRuntime() {
    return this.engine.getRuntime();
  }

  getCardsMaps(): LorcanaCardsMaps {
    return createCardsMapsFromStaticResources(this.getResolvedStaticResources());
  }

  getMoveLogHistory() {
    return this.engine.getRuntime().getMoveLogHistory();
  }

  protected override extendUndoStep<T>(run: () => T): T {
    return this.engine.extendUndoStep(run);
  }

  canUndo(playerId: string): boolean {
    return this.engine.canUndo(playerId);
  }

  /** Gives a player whose turn was skipped a new clock, and keeps the logs. */
  resetPlayerTimeAfterSkip(...args: Parameters<typeof this.engine.resetPlayerTimeAfterSkip>): void {
    this.engine.resetPlayerTimeAfterSkip(...args);
  }

  followHostClock(now: number): void {
    this.engine.followHostClock(now);
  }

  canUndoToTurnStart(playerId: string): boolean {
    return this.engine.canUndoToTurnStart(playerId);
  }

  getTurnStartCheckpointSnapshot(): LorcanaUndoStackEntrySnapshot | null {
    return this.engine.getTurnStartCheckpointSnapshot();
  }

  getTurnStartStateID(): number | null {
    return this.engine.getTurnStartStateID();
  }

  getUndoStackSnapshot(): LorcanaUndoStackEntrySnapshot[] {
    return this.engine.getUndoStackSnapshot().map(
      (entry) =>
        ({
          ...entry,
          state: entry.state,
          runtimeSnapshot: entry.runtimeSnapshot,
        }) satisfies LorcanaUndoStackEntrySnapshot,
    );
  }

  restoreAuthoritativeSnapshot(snapshot: LorcanaServerAuthoritativeSnapshot): void {
    this.engine.restoreAuthoritativeSnapshot({
      state: snapshot.state as LorcanaMatchState,
      ...(snapshot.undoStack
        ? {
            undoStack: snapshot.undoStack.map((entry) => ({
              ...entry,
              state: entry.state,
              runtimeSnapshot: entry.runtimeSnapshot,
            })),
          }
        : {}),
      turnStartCheckpoint: snapshot.turnStartCheckpoint ?? null,
      turnStartStateID: snapshot.turnStartStateID ?? null,
    });
    this.#automatedActionBlockedStateTracker.clear();
  }

  override undo(playerId: string, prevStateID?: number): CommandResult {
    return this.performUndo(playerId, prevStateID, "undo");
  }

  undoToTurnStart(playerId: string, prevStateID?: number): CommandResult {
    return this.performUndo(playerId, prevStateID, "undoToTurnStart");
  }

  private performUndo(
    playerId: string,
    prevStateID: number | undefined,
    move: "undo" | "undoToTurnStart",
  ): CommandResult {
    const runtime = this.engine.getRuntime();
    const { gameEvents: previousGameEventCount, moveLogs: previousLogCount } =
      this.#publishedCounts(runtime);
    const wasAccepted =
      move === "undo"
        ? this.engine.undo(playerId, prevStateID)
        : this.engine.undoToTurnStart(playerId, prevStateID);

    if (!wasAccepted) {
      return {
        success: false,
        error: "Cannot undo right now.",
        errorCode: "UNDO_NOT_AVAILABLE",
        currentStateID: this.getStateID(),
      };
    }

    return {
      success: true,
      stateID: this.getStateID(),
      state: this.engine.getState() as LorcanaMatchState,
      patches: [],
      gameEvents: runtime.getPublishedGameEvents().slice(previousGameEventCount),
      processedCommand: {
        commandID: `${move}-${playerId}-${Date.now()}`,
        move,
      },
      animations: [],
      undoable: false,
      moveLogs: runtime.getMoveLogHistory().slice(previousLogCount),
    };
  }

  /**
   * End the game in favour of `winnerId` with a server-issued reason.
   * With `options.loserId` only that player loses (e.g. on time): in a
   * multiplayer game they leave and the game goes on until one player remains
   * (CR 9.2.3, 1.8.1.3); with two players this is the same as ending the game.
   *
   * Uses `actorRole = "judge"` so the serverOnly forfeitGame move is accepted.
   * Callers must persist the resulting state via the normal commitMoveState path.
   */
  forfeitGame(
    winnerId: PlayerId,
    reason: string,
    options: { loserId?: PlayerId } = {},
  ): import("#core").CommandResult {
    const input: LorcanaRuntimeMoveInputs["forfeitGame"] = {
      args:
        options.loserId === undefined
          ? { winnerId, reason }
          : { winnerId, reason, loserId: options.loserId },
    };
    const runtime = this.engine.getRuntime();
    const { gameEvents: previousGameEventCount, moveLogs: previousLogCount } =
      this.#publishedCounts(runtime);
    const result = this.engine.executeMoveForPlayer(
      winnerId as string,
      "forfeitGame",
      input as never,
      "judge",
    );
    if (!result.success) {
      return {
        success: false,
        error: result.reason ?? "forfeitGame failed",
        errorCode: result.code ?? "EXECUTE_FAILED",
        currentStateID: this.getStateID(),
      };
    }
    return {
      success: true,
      stateID: result.result?.stateID ?? this.getStateID(),
      state: result.result?.state ?? (this.engine.getState() as LorcanaMatchState),
      patches: result.result?.patches ?? [],
      gameEvents:
        result.result?.gameEvents ?? runtime.getPublishedGameEvents().slice(previousGameEventCount),
      animations: result.result?.animations ?? [],
      undoable: false,
      moveLogs: result.result?.moveLogs ?? runtime.getMoveLogHistory().slice(previousLogCount),
      processedCommand: {
        commandID: `forfeit-${winnerId}-${Date.now()}`,
        move: "forfeitGame",
        input,
      },
    };
  }

  protected executeMoveViaEngine<K extends keyof LorcanaRuntimeMoveInputs & string>(
    moveId: K,
    input: LorcanaRuntimeMoveInputs[K],
    ctx: { playerId: string; prevStateID?: number; sentByPlayer?: boolean },
  ): CommandResult {
    const currentStateID = this.getStateID();
    if (ctx.prevStateID !== undefined && ctx.prevStateID !== currentStateID) {
      return {
        success: false,
        error: `Expected state ${currentStateID}`,
        errorCode: "STALE_STATE",
        currentStateID,
      };
    }
    const runtime = this.engine.getRuntime();
    const { gameEvents: previousGameEventCount, moveLogs: previousLogCount } =
      this.#publishedCounts(runtime);
    const result = this.engine.executeMoveForPlayer(
      ctx.playerId,
      moveId as string,
      input as never,
      "player",
      { sentByPlayer: ctx.sentByPlayer },
    );
    if (!result.success) {
      return {
        success: false,
        error: result.reason ?? "Move execution failed",
        errorCode: result.code ?? "EXECUTE_FAILED",
        currentStateID: this.getStateID(),
      };
    }
    const commandEnvelope: CommandEnvelope = {
      commandID: "commandID",
      move: "move",
    };
    const commandResult: CommandResult = {
      success: true,
      stateID: result.result?.stateID ?? this.getStateID(),
      state: result.result?.state ?? (this.engine.getState() as LorcanaMatchState),
      patches: result.result?.patches ?? [],
      gameEvents:
        result.result?.gameEvents ?? runtime.getPublishedGameEvents().slice(previousGameEventCount),
      animations: result.result?.animations ?? [],
      undoable: result.result?.undoable ?? false,
      moveLogs: result.result?.moveLogs || runtime.getMoveLogHistory().slice(previousLogCount),
      processedCommand: {
        ...commandEnvelope,
        commandID: `server-${ctx.playerId}-${moveId}-${Date.now()}`,
        input,
        move: moveId,
      },
    };

    return commandResult;
  }

  protected validateMoveForPlayerViaEngine<K extends keyof LorcanaRuntimeMoveInputs & string>(
    moveId: K,
    input: LorcanaRuntimeMoveInputs[K],
    ctx: { playerId: string },
  ): EngineMoveValidationResult {
    return this.engine.validateMoveForPlayer(ctx.playerId, moveId as string, input as never);
  }

  protected enumerateMovesForPlayerViaEngine(
    playerId: string,
  ): Array<keyof LorcanaRuntimeMoveInputs & string> {
    return this.engine.enumerateMovesForPlayer(playerId) as Array<
      keyof LorcanaRuntimeMoveInputs & string
    >;
  }

  protected override getAutomatedPlanningBoardForPlayer(
    playerId: PlayerId,
  ): LorcanaProjectedBoardView {
    return (this.engine
      .getRuntime()
      .getProjectedBoardView(
        { role: "player", playerID: playerId },
        { serverTimestamp: Date.now() },
      ) ?? this.getBoard()) as LorcanaProjectedBoardView;
  }

  protected loadStateViaEngine(state: LorcanaMatchState): void {
    this.engine.getRuntime().loadState(state);
    this.#automatedActionBlockedStateTracker.clear();
  }

  public resolveAutomatedActionStrategyForPlayer(
    strategyId: string,
    playerId: PlayerId,
  ): AutomatedActionStrategyOption | undefined {
    const board = this.getAutomatedPlanningBoardForPlayer(playerId);
    const { actorDeckProfile } = buildAutomatedActionDeckPlanningMetadata({
      actorId: playerId,
      board,
      staticResources: this.getResolvedStaticResources(),
    });

    return resolveAutomatedActionStrategyOption({
      actorColorPairId: actorDeckProfile?.colorPairId,
      strategyId,
    });
  }

  public getCurrentActorId(): PlayerId | undefined {
    const actorResolution = resolveServerCurrentActor({
      state: this.getState(),
      staticResources: this.getResolvedStaticResources(),
    });

    return actorResolution.actorId;
  }

  public enumerateAutomatedActionsForCurrentActor(
    options: AutomatedActionEnumerationOptions = {},
  ): AutomatedActionEnumerationResult {
    const state = this.getState();
    const actorResolution = resolveServerCurrentActor({
      state,
      staticResources: this.getResolvedStaticResources(),
    });
    const actorId = actorResolution.actorId;
    const board = actorId ? this.getAutomatedPlanningBoardForPlayer(actorId) : this.getBoard();

    return enumerateAutomatedActionsWithAdapter(
      {
        actorId,
        authoritativeHints: actorId
          ? {
              actorBoard: board,
              bagItems: state.G.triggeredAbilities.bag.items ?? ([] as BagEffectEntry[]),
              pendingEffects: state.G.pendingEffects ?? ([] as PendingActionEffect[]),
              state,
            }
          : undefined,
        availableMoveIds: actorId ? this.enumerateMovesForPlayerViaEngine(actorId) : [],
        board,
        concede: (resolvedActorId) =>
          this.executeMoveInputForPlayer("concede", resolvedActorId, {
            args: {
              playerId: resolvedActorId,
            },
          }),
        createErrorResult: (error, errorCode) => this.createErrorResult(error, errorCode),
        createNoopResult: () => this.createNoopResult(),
        executeCandidate: (resolvedActorId, candidate) =>
          this.executeAutomatedActionCandidate(resolvedActorId, candidate, {
            autoBagDrainResolverScope: "acting-player",
          }),
        getDefinitionByInstanceId: (cardId) =>
          this.getCardDefinitionByInstanceId(cardId) as LorcanaCard,
        passTurn: (resolvedActorId) =>
          this.executeMoveInputForPlayer("passTurn", resolvedActorId, { args: {} }, undefined, {
            autoBagDrainResolverScope: "acting-player",
          }),
        previewChallenge: (attackerId, defenderId) =>
          actorId ? this.previewChallengeForActor(actorId, attackerId, defenderId) : null,
        state,
        staticResources: this.getResolvedStaticResources(),
        validateCandidate: (resolvedActorId, candidate) =>
          this.validateAutomatedActionCandidate(resolvedActorId, candidate),
      },
      options,
      [actorResolution],
    );
  }

  /**
   * Apply one already-enumerated automated-action candidate for the current
   * actor (or `options.actorId`) without re-running the planner. The candidate
   * goes through the normal move validation and execution, with the same
   * acting-player bag draining as `takeAutomatedActionForCurrentActor`; a
   * stale or illegal candidate returns a failed CommandResult and changes
   * nothing.
   */
  public executeAutomatedActionCandidateForCurrentActor(
    candidate: AutomatedActionCandidate,
    options: { actorId?: PlayerId } = {},
  ): CommandResult {
    const actorId = options.actorId ?? this.getCurrentActorId();
    if (!actorId) {
      return this.createErrorResult(
        "Unable to resolve an actor for automated action execution",
        "AUTOMATED_ACTION_ACTOR_UNRESOLVED",
      );
    }
    return this.executeAutomatedActionCandidate(actorId, candidate, {
      autoBagDrainResolverScope: "acting-player",
    });
  }

  /**
   * Play the current position forward with a cheap seeded policy until the game
   * ends, `maxTurns` / `untilTurn` is reached, or `maxSteps` actions were
   * applied. Uses candidate enumeration without deck profiling (unless the
   * policy is `strategy`) and applies each pick directly. Mutates this server's
   * state: run it on a restored or determinized copy. Same position and same
   * seed give the same result. The opt-in `ismcts` policy searches each
   * decision on determinized copies of this server (see `chooseIsmctsMove`).
   */
  public fastRollout(options: FastRolloutOptions): FastRolloutResult {
    const policy = options.policy;
    const rolloutOptions =
      policy?.kind === "ismcts"
        ? {
            ...options,
            policy: createIsmctsRolloutPolicy(this, policy, {
              seed: options.seed,
              searchCaps: options.searchCaps,
            }),
          }
        : options;
    return runFastRollout(
      {
        enumerate: (enumerationOptions) =>
          this.enumerateAutomatedActionsForCurrentActor(enumerationOptions),
        execute: (actorId, candidate) =>
          this.executeAutomatedActionCandidateForCurrentActor(candidate, { actorId }),
        getCurrentActorId: () => this.getCurrentActorId(),
        getLore: () => ({ ...((this.getState().G as LorcanaG).lore ?? {}) }),
        getTurnNumber: () => this.getTurnNumber(),
        getWinner: () => this.getWinner(),
        hasGameEnded: () => this.hasGameEnded(),
        passTurn: (actorId) =>
          this.executeMoveInputForPlayer("passTurn", actorId, { args: {} }, undefined, {
            autoBagDrainResolverScope: "acting-player",
          }),
        getMulliganView: (actorId) => {
          const state = this.getState();
          const zoneCards = state.ctx.zones.private.zoneCards;
          const definitionOf = (instanceId: string) =>
            this.staticResources.instances.get(instanceId)?.definitionId ?? instanceId;
          return {
            hand: (zoneCards[`hand:${actorId}`] ?? []).map((instanceId) => ({
              instanceId,
              definitionId: definitionOf(instanceId),
            })),
            deck: (zoneCards[`deck:${actorId}`] ?? []).map(definitionOf).sort(),
            onPlay: state.ctx.status.otp === actorId,
          };
        },
      },
      rolloutOptions,
    );
  }

  public takeAutomatedActionForCurrentActor(
    options: AutomatedActionExecutionOptions = {},
  ): AutomatedActionExecutionResult {
    const state = this.getState();
    const stateFingerprint = computeAutomatedActionStateFingerprint(state);
    const actorResolution = resolveServerCurrentActor({
      state,
      staticResources: this.getResolvedStaticResources(),
    });
    const actorId = actorResolution.actorId;
    const board = actorId ? this.getAutomatedPlanningBoardForPlayer(actorId) : this.getBoard();
    let latestTrace: Parameters<AutomatedActionTraceSink["push"]>[0] | undefined;
    const traceSink: AutomatedActionTraceSink = {
      push(trace) {
        latestTrace = trace;
      },
    };

    let result = takeAutomatedActionWithAdapter(
      {
        actorId,
        authoritativeHints: actorId
          ? {
              actorBoard: board,
              bagItems: state.G.triggeredAbilities.bag.items ?? ([] as BagEffectEntry[]),
              pendingEffects: state.G.pendingEffects ?? ([] as PendingActionEffect[]),
              state,
            }
          : undefined,
        availableMoveIds: actorId ? this.enumerateMovesForPlayerViaEngine(actorId) : [],
        board,
        concede: (resolvedActorId) =>
          this.executeMoveInputForPlayer("concede", resolvedActorId, {
            args: {
              playerId: resolvedActorId,
            },
          }),
        createErrorResult: (error, errorCode) => this.createErrorResult(error, errorCode),
        createNoopResult: () => this.createNoopResult(),
        executeCandidate: (resolvedActorId, candidate) =>
          this.executeAutomatedActionCandidate(resolvedActorId, candidate, {
            autoBagDrainResolverScope: "acting-player",
          }),
        getDefinitionByInstanceId: (cardId) =>
          this.getCardDefinitionByInstanceId(cardId) as LorcanaCard,
        passTurn: (resolvedActorId) =>
          this.executeMoveInputForPlayer("passTurn", resolvedActorId, { args: {} }, undefined, {
            autoBagDrainResolverScope: "acting-player",
          }),
        previewChallenge: (attackerId, defenderId) =>
          actorId ? this.previewChallengeForActor(actorId, attackerId, defenderId) : null,
        state,
        staticResources: this.getResolvedStaticResources(),
        validateCandidate: (resolvedActorId, candidate) =>
          this.validateAutomatedActionCandidate(resolvedActorId, candidate),
      },
      {
        ...options,
        traceSink,
      },
      [actorResolution],
    );

    if (result.finalResult.success && result.blocked) {
      const observation = this.#automatedActionBlockedStateTracker.observe({
        actorId: result.actorId,
        stateFingerprint,
      });

      if (observation.repeatedStateDeadlock && result.actorId) {
        const concedeResult = this.executeMoveInputForPlayer("concede", result.actorId, {
          args: {
            playerId: result.actorId,
          },
        });

        result = {
          ...result,
          fallbackTaken: "concede",
          finalResult: concedeResult,
        };
      }
    }

    if (latestTrace) {
      options.traceSink?.push({
        ...latestTrace,
        ...(result.blocked ? { blocked: result.blocked } : {}),
        ...(result.fallbackTaken ? { fallbackTaken: result.fallbackTaken } : {}),
        finalResult: result.finalResult.success
          ? {
              stateId: result.finalResult.stateID,
              success: true,
            }
          : {
              error: result.finalResult.error,
              errorCode: result.finalResult.errorCode,
              stateId: result.finalResult.currentStateID,
              success: false,
            },
      });
    }

    return result;
  }
}

export function createLorcanaServerGame(
  playersInfo: { player: Player }[],
  init: LorcanaEngineInit,
): LorcanaServer {
  const players = playersInfo.map((p) => p.player);
  return new LorcanaServer({ ...init, players });
}

export type { LorcanaMatchState };
