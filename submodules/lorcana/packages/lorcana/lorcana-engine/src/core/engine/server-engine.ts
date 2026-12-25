/**
 * Responsibility: authoritative runtime host and state distributor.
 * Owns command validation/execution against `MatchRuntime` and broadcasts
 * authoritative state updates to connected clients.
 *
 * Docs:
 * - ../../docs/ENGINE_SIMPLIFICATION_PLAN.md
 */

import {
  MatchRuntime,
  createCardsMapsFromStaticResources,
  type DeepReadonly,
  type MatchRuntimeConfig,
  type MatchState,
  type FilteredMatchView,
  type CommandEnvelope,
  type CommandResult,
  type MoveInput,
  type MatchStaticResources,
  type RuntimeActorRole,
  type RuntimeSnapshot,
  type ViewRoleContext,
} from "../runtime";
import type { Player } from "../runtime/match-runtime.types";
import type {
  InMemoryTransport,
  ClientMessage,
  UpdateFullMessage,
  SyncFullMessage,
  ErrorMessage,
} from "../runtime/protocol-types";
import {
  PROTOCOL_VERSION,
  isUpdateActionMessage,
  isSyncRequestMessage,
  isUndoRequestMessage,
} from "../runtime/protocol-types";
import type {
  EngineProjectionSnapshot,
  GameEngine,
  EngineActorContext,
  EngineMoveValidationResult,
  EngineMoveExecutionResult,
  EngineMoveHistoryEntry,
} from "./contracts";
import { followHostClock, resetPlayerTimeAfterSkip } from "../runtime/time-control";
import { getLogger } from "@logtape/logtape";
import { resolveTurnOwnerId } from "../runtime/turn-owner";

const logger = getLogger(["core-engine", "server-engine"]);

import type { MoveRecord, RuntimeMoveInputMap } from "../runtime/match-runtime.types";

type InferMoveInputMap<TMoves extends MoveRecord> = RuntimeMoveInputMap<TMoves>;

/** What a player sent, as `readClientInput` read it. */
type PlayerInput = {
  input: MoveInput | undefined;
  namesHiddenCard: boolean;
  withoutGuess?: MoveInput;
};

export interface ServerEngineConfig {
  runtimeConfig: MatchRuntimeConfig;
  players: Player[];
  seed?: string;
  /** Server-side game ID (e.g. the API's gameId). Stored in ctx.gameID so the
   *  projected board view carries the correct identifier for replay lookup. */
  gameID?: string;
  /** Server-side match ID. Stored in ctx.matchID. */
  matchID?: string;
  staticResources: MatchStaticResources;
  capturePatches?: boolean;
  debugMode?: boolean;
  choosingFirstPlayer?: string;
  /**
   * When true, skip game initialization in MatchRuntime.
   * Used for the deserialization fast path (restoreAuthoritativeSnapshot follows immediately).
   */
  _skipInitialization?: boolean;
  /**
   * Optional hook called after a client command succeeds and before its
   * authoritative state is recorded and broadcast. Returns whether everything
   * it did can be undone; the client command and the hook are undone as one move.
   */
  postProcessClientCommand?: (
    runtime: MatchRuntime,
    playerId: string,
    command: CommandEnvelope,
  ) => boolean;
  /** Runs after each recorded move and undo, whether it came from a client or the host. */
  onStateTransition?: () => void;
  /** Evaluated against the pre-command state. */
  shouldPostProcessClientCommand?: (playerId: string, command: CommandEnvelope) => boolean;
  /**
   * Simulation mode for engines with no connected clients (bot-vs-bot games,
   * rollouts). `executeMoveForPlayer` then skips packet animations, the
   * state/move history, the undo stack and turn-start checkpoints, and the
   * transport broadcast (state-update handlers still run). Undo is therefore
   * never available: `canUndo` / `canUndoToTurnStart` return false and
   * `undo` / `undoToTurnStart` are refused. Rules outcomes are unchanged.
   */
  headless?: boolean;
  /**
   * Send each connection only what that player or spectator may see. On by default. With `false`
   * every connection gets the full state, hidden cards included, and only the client's board
   * hides them: use that for tests in one process, never for a real connection.
   */
  filterConnections?: boolean;
  /**
   * Use `staticResources` as given instead of rebuilding them from their
   * cards maps. Static resources are immutable, so engines built for the same
   * cards (e.g. from one match template) can share one instance. Omitted: they
   * are rebuilt, as before.
   */
  reuseStaticResources?: boolean;
}

export interface UndoStackEntry {
  stateID: number;
  playerId: string;
  state: MatchState;
  runtimeSnapshot: RuntimeSnapshot;
  undoneStateID: number;
  undoneMoveId?: string;
}

/** One text for every refused guess at a hidden card, so it does not tell which guess is right. */
const HIDDEN_CARD_REFUSAL = "This move names a card you can't see";

export class ServerEngine implements GameEngine {
  private runtime: MatchRuntime;
  private transports: Map<string, InMemoryTransport> = new Map();
  private moveHistory: EngineMoveHistoryEntry[] = [];
  private stateUpdateHandlers: Array<(stateID: number) => void> = [];
  private debug: boolean = false;
  private staticResources: MatchStaticResources;
  private postProcessClientCommand?: ServerEngineConfig["postProcessClientCommand"];
  private shouldPostProcessClientCommand?: ServerEngineConfig["shouldPostProcessClientCommand"];
  private onStateTransition?: ServerEngineConfig["onStateTransition"];
  private undoStack: UndoStackEntry[] = [];
  private turnStartCheckpoint: UndoStackEntry | null = null;
  private turnStartStateID: number | null = null;
  private extendingUndoStep = false;
  private readonly headless: boolean;
  private readonly filterConnections: boolean;
  private static readonly UNDO_STACK_MAX_ENTRIES = 25;

  constructor(config: ServerEngineConfig) {
    this.debug = config.debugMode ?? false;
    this.headless = config.headless ?? false;
    this.filterConnections = config.filterConnections ?? true;
    this.staticResources = config.staticResources;
    this.postProcessClientCommand = config.postProcessClientCommand;
    this.shouldPostProcessClientCommand = config.shouldPostProcessClientCommand;
    this.onStateTransition = config.onStateTransition;

    if (config._skipInitialization) {
      // Fast path: skip game initialization and static resource round-trip.
      // restoreAuthoritativeSnapshot() will immediately load the real state.
      const emptyCardsMaps = { cardInstances: {}, owners: {} };
      this.runtime = new MatchRuntime(config.runtimeConfig, {
        players: config.players,
        seed: config.seed,
        gameID: config.gameID,
        matchID: config.matchID,
        capturePatches: config.capturePatches ?? false,
        cardsMaps: emptyCardsMaps,
        cardCatalog: config.staticResources.cards,
        choosingFirstPlayer: config.choosingFirstPlayer,
        _skipInitialization: true,
        _prebuiltStaticResources: config.staticResources,
      });
      return;
    }

    this.runtime = new MatchRuntime(config.runtimeConfig, {
      players: config.players,
      seed: config.seed,
      gameID: config.gameID,
      matchID: config.matchID,
      capturePatches: config.capturePatches ?? false,
      //TODO: We could pass both `cardsMaps` and `cardCatalog` from constructuror
      cardsMaps: config.reuseStaticResources
        ? { cardInstances: {}, owners: {} }
        : createCardsMapsFromStaticResources(config.staticResources),
      cardCatalog: config.staticResources.cards,
      choosingFirstPlayer: config.choosingFirstPlayer,
      ...(config.reuseStaticResources ? { _prebuiltStaticResources: config.staticResources } : {}),
    });

    this.turnStartStateID = this.runtime.getCurrentStateID();
  }

  private resolveAuthoritativeActorPlayerId(): string {
    const state = this.runtime.getState();
    return state.ctx.priority.holder ?? state.ctx.playerIds[0] ?? "";
  }

  acceptConnection(playerId: string, transport: InMemoryTransport): void {
    this.transports.set(playerId, transport);

    transport.onMessage((message) => {
      this.handleClientMessage(playerId, message as ClientMessage);
    });

    this.sendFullSync(playerId);
  }

  private handleClientMessage(playerId: string, message: ClientMessage): void {
    if (isUpdateActionMessage(message)) {
      const currentStateID = this.runtime.getCurrentStateID();
      if (message.prevStateID !== currentStateID) {
        this.sendError(playerId, "STALE_STATE", `Expected state ${currentStateID}`, true);
        return;
      }

      if (this.runtime.getRuntimeConfig().moves[message.command.move]?.clientForbidden) {
        this.sendError(
          playerId,
          "FORBIDDEN",
          `Move '${message.command.move}' cannot be sent by a client`,
          false,
        );
        return;
      }

      const read = this.readPlayerInput(playerId, message.command.input, message.command.move);
      const { namesHiddenCard } = read;

      if (this.debug) {
        logger.debug(
          `Received command from player ${playerId}: ${message.command.move} with input:`,
          { input: message.command.input },
        );
      }

      const previousState = this.runtime.getState();
      const previousStateID = this.runtime.getCurrentStateID();
      const runtimeSnapshotBeforeMove = this.runtime.createRuntimeSnapshot();
      const commandTimestamp = Date.now();
      const shouldPostProcess =
        this.shouldPostProcessClientCommand?.(playerId, message.command) ?? true;
      const { result, droppedGuess } = this.processRead(read, (input) =>
        this.runtime.processCommand(
          { ...message.command, input },
          playerId,
          message.prevStateID,
          commandTimestamp,
          "player",
        ),
      );

      if (result.success) {
        const postProcessUndoable = shouldPostProcess
          ? (this.postProcessClientCommand?.(this.runtime, playerId, message.command) ?? true)
          : true;
        const undoable = result.undoable && postProcessUndoable;
        const processedResult = this.withPacketAnimations(
          // The answer repeats the player's own words, not which of them were taken out.
          { ...result, undoable, processedCommand: message.command },
          previousState,
          message.command,
          playerId,
          "player",
        );
        const newStateID = this.runtime.getCurrentStateID();
        const newState = this.runtime.getState();
        this.recordMoveTransition({
          input: droppedGuess ?? message.command.input,
          moveId: message.command.move,
          newState,
          newStateID,
          playerId,
          previousState,
          previousStateID,
          runtimeSnapshotBeforeMove,
          timestamp: commandTimestamp,
          transitionType: "move",
          undoable,
          actorRole: "player",
        });

        this.broadcastStateUpdate(processedResult, newStateID, previousState, playerId);
      } else {
        const error = namesHiddenCard ? HIDDEN_CARD_REFUSAL : result.error || "Command failed";
        this.sendError(playerId, "INVALID_MOVE", error, false);
      }
    } else if (isUndoRequestMessage(message)) {
      this.undo(playerId, message.prevStateID, message.commandID);
    } else if (isSyncRequestMessage(message)) {
      this.sendFullSync(playerId);
    }
  }

  /** A player's input without ids they may not name, and whether it named a hidden card. */
  private readPlayerInput(
    playerId: string,
    input: MoveInput | undefined,
    moveId: string,
  ): PlayerInput {
    const { readClientInput } = this.runtime.getRuntimeConfig();
    return (
      readClientInput?.(this.runtime.getState(), playerId, input, moveId) ?? {
        input,
        namesHiddenCard: false,
      }
    );
  }

  /**
   * Plays what a player sent; when that is refused, the same without what they guessed.
   * `droppedGuess` is that second input, when it was the one played: the history keeps it.
   */
  private processRead(
    { input, withoutGuess }: PlayerInput,
    process: (input: MoveInput | undefined) => CommandResult,
  ): { result: CommandResult; droppedGuess?: MoveInput } {
    const result = process(input);
    return result.success || withoutGuess === undefined
      ? { result }
      : { result: process(withoutGuess), droppedGuess: withoutGuess };
  }

  private broadcastStateUpdate(
    result: Extract<CommandResult, { success: true }>,
    stateID: number,
    previousState: MatchState,
    /** The player who sent the command; none when the host or a bot made it. */
    senderId?: string,
  ): void {
    const fullState = this.runtime.getState();
    const { maskForViewer } = this.runtime.getRuntimeConfig();
    const failures: unknown[] = [];

    for (const [playerId, transport] of this.transports) {
      // A card hidden before and after the move stays unnamed.
      const mask = <T>(value: T): T =>
        !this.filterConnections || !maskForViewer
          ? value
          : maskForViewer([previousState, fullState], this.getViewerRole(playerId), value);
      // Players know what they sent themselves.
      const command =
        playerId === senderId ? result.processedCommand : mask(result.processedCommand);
      const animations = mask(result.animations);
      const message: UpdateFullMessage = {
        type: "UPDATE_FULL",
        reason: "PATCH_DISABLED",
        stateID,
        canUndo: this.canUndoForRecipient(playerId),
        protocolVersion: PROTOCOL_VERSION,
        matchID: fullState.ctx.matchID,
        processedCommand: command,
        animations,
        state: this.getStateFor(playerId, fullState),
      };
      if (this.debug) {
        logger.debug(
          `Broadcasting full state update to player ${playerId} (stateID: ${stateID}):`,
          {
            message,
            command,
          },
        );
      }

      // The move is done: a client that fails on it must not keep it from the others.
      try {
        transport.simulateReceive(message);
      } catch (error) {
        failures.push(error);
      }
    }

    this.notifyStateUpdate(stateID);
    if (failures.length > 0) throw failures[0];
  }

  private sendFullSync(playerId: string): void {
    const transport = this.transports.get(playerId);
    if (!transport) return;
    const fullState = this.runtime.getState();

    const message: SyncFullMessage = {
      type: "SYNC_FULL",
      stateID: fullState.ctx._stateID,
      canUndo: this.canUndoForRecipient(playerId),
      state: this.getStateFor(playerId, fullState),
      protocolVersion: PROTOCOL_VERSION,
      matchID: fullState.ctx.matchID,
      matchData: {
        gameID: fullState.ctx.gameID,
        rulesetHash: fullState.ctx.rulesetHash,
        playerIds: [...fullState.ctx.playerIds],
      },
    };

    transport.simulateReceive(message);
  }

  /** A connection that is not a player's watches the game. */
  private getViewerRole(playerId: string): ViewRoleContext {
    return this.runtime.getState().ctx.playerIds.includes(playerId as never)
      ? { role: "player", playerID: playerId }
      : { role: "spectator" };
  }

  /** The state this connection gets: whoever receives it can read all of it. */
  private getStateFor(playerId: string, fullState: MatchState): MatchState {
    if (!this.filterConnections) return fullState;
    const viewer = this.getViewerRole(playerId);
    const { connectionState } = this.runtime.getRuntimeConfig();
    return (
      connectionState?.(fullState, viewer, this.staticResources) ??
      (this.runtime.getFilteredView(viewer) as MatchState)
    );
  }

  private canUndoForRecipient(playerId: string): boolean {
    return playerId === "spectator" ? false : this.canUndo(playerId);
  }

  private sendError(
    playerId: string,
    code: ErrorMessage["code"],
    message: string,
    resyncRequired: boolean,
  ): void {
    const transport = this.transports.get(playerId);
    if (!transport) return;
    transport.simulateReceive({
      type: "ERROR",
      code,
      message,
      resyncRequired,
      currentStateID: this.runtime.getCurrentStateID(),
      protocolVersion: PROTOCOL_VERSION,
      matchID: this.runtime.getState().ctx.matchID,
    } as ErrorMessage);
  }

  /** True when the engine runs in headless simulation mode (see ServerEngineConfig.headless). */
  isHeadless(): boolean {
    return this.headless;
  }

  /**
   * Run commands that belong to the player's last move, such as its automatic triggers.
   * They join that move's undo step: one undo takes all of them back, and none of them can
   * be undone alone. A command that cannot be undone closes the step as usual.
   */
  extendUndoStep<T>(run: () => T): T {
    this.extendingUndoStep = true;
    try {
      return run();
    } finally {
      this.extendingUndoStep = false;
    }
  }

  /**
   * Gives a player whose turn was skipped a new clock. Nothing before it can be undone: that
   * would bring the old clock back.
   */
  resetPlayerTimeAfterSkip(
    playerId: string,
    resetMs?: number,
    options?: Parameters<typeof resetPlayerTimeAfterSkip>[3],
  ): void {
    const isTurnStart = this.turnStartStateID === this.runtime.getCurrentStateID();
    this.runtime.updateClocks((state) =>
      resetPlayerTimeAfterSkip(state, playerId, resetMs, options),
    );
    this.undoStack = [];
    this.turnStartCheckpoint = null;
    // The next player's turn may already have started: they can still go back to here.
    this.turnStartStateID = isTurnStart ? this.runtime.getCurrentStateID() : null;
  }

  /** Keeps the clock going when the host clock was set back; charges nobody. */
  followHostClock(now: number): void {
    this.runtime.updateClocks((state) => followHostClock(state, now));
  }

  canUndo(playerId: string): boolean {
    if (this.headless) {
      return false;
    }
    // A game that is over stays over.
    if (this.runtime.getState().ctx.status.gameEnded) {
      return false;
    }
    const topEntry = this.undoStack.at(-1);
    return topEntry !== undefined && topEntry.playerId === playerId;
  }

  canUndoToTurnStart(playerId: string): boolean {
    if (this.headless) {
      return false;
    }
    const checkpoint = this.turnStartCheckpoint;
    const state = this.runtime.getState();
    return (
      !state.ctx.status.gameEnded &&
      checkpoint !== null &&
      checkpoint.playerId === playerId &&
      resolveTurnOwnerId(state.ctx, state.G) === playerId &&
      checkpoint.state.ctx.status.turn === state.ctx.status.turn &&
      checkpoint.stateID === this.turnStartStateID &&
      this.undoStack.some((entry) => entry.playerId === playerId)
    );
  }

  undo(playerId: string, prevStateID?: number, commandID?: string): boolean {
    if (typeof prevStateID === "number" && prevStateID !== this.runtime.getCurrentStateID()) {
      this.sendError(
        playerId,
        "STALE_STATE",
        `Expected state ${this.runtime.getCurrentStateID()}`,
        true,
      );
      return false;
    }

    if (!this.canUndo(playerId)) {
      this.sendError(playerId, "INVALID_MOVE", "Cannot undo: no undoable history available", false);
      return false;
    }

    return this.restoreUndoCheckpoint(playerId, this.undoStack.at(-1)!, "undo", commandID);
  }

  undoToTurnStart(playerId: string, prevStateID?: number, commandID?: string): boolean {
    if (typeof prevStateID === "number" && prevStateID !== this.runtime.getCurrentStateID()) {
      this.sendError(
        playerId,
        "STALE_STATE",
        `Expected state ${this.runtime.getCurrentStateID()}`,
        true,
      );
      return false;
    }
    if (!this.canUndoToTurnStart(playerId)) {
      this.sendError(playerId, "INVALID_MOVE", "Cannot undo: no clean turn start available", false);
      return false;
    }
    return this.restoreUndoCheckpoint(
      playerId,
      this.turnStartCheckpoint!,
      "undoToTurnStart",
      commandID,
    );
  }

  private restoreUndoCheckpoint(
    playerId: string,
    checkpoint: UndoStackEntry,
    move: "undo" | "undoToTurnStart",
    commandID?: string,
  ): boolean {
    const previousState = this.runtime.getState();
    const previousStateID = this.runtime.getCurrentStateID();
    const timestamp = Date.now();
    const nextStateID = previousStateID + 1;
    const undoCommand: CommandEnvelope = {
      commandID: commandID ?? `${move}-${playerId}-${timestamp}`,
      move,
    };

    this.runtime.restoreState(checkpoint.state, checkpoint.runtimeSnapshot, {
      preserveHistory: true,
      newStateID: nextStateID,
    });
    const { gameEvents, moveLogs } = this.runtime.appendSyntheticCommand(
      undoCommand,
      playerId,
      timestamp,
    );
    const restoredState = this.runtime.getState();

    this.undoStack = move === "undo" ? this.undoStack.slice(0, -1) : [];
    if (move === "undoToTurnStart" || checkpoint.stateID === this.turnStartStateID) {
      this.turnStartCheckpoint = null;
      this.turnStartStateID = nextStateID;
    }
    this.moveHistory.push({
      moveId: move,
      playerId,
      role: "player",
      timestamp,
      stateID: nextStateID,
      turnNumber: restoredState.ctx.status.turn,
      transitionType: "undo",
      newStateID: nextStateID,
      undoneStateID: checkpoint.undoneStateID,
      restoredCheckpointStateID: checkpoint.stateID,
      undoneMoveId: checkpoint.undoneMoveId,
    });

    const result = this.withPacketAnimations(
      {
        success: true,
        stateID: nextStateID,
        state: restoredState,
        patches: [],
        gameEvents,
        processedCommand: undoCommand,
        animations: [],
        undoable: false,
        moveLogs,
      },
      previousState,
      undoCommand,
      playerId,
      "player",
    );

    this.onStateTransition?.();
    this.broadcastStateUpdate(result, nextStateID, previousState, playerId);

    return true;
  }

  getState(): DeepReadonly<MatchState> {
    return this.runtime.getState() as DeepReadonly<MatchState>;
  }

  getStateID(): number {
    return this.runtime.getCurrentStateID();
  }

  getBoard(): DeepReadonly<FilteredMatchView> {
    return this.runtime.getProjectedBoardView(
      { role: "judge" },
      { serverTimestamp: Date.now() },
    ) as DeepReadonly<FilteredMatchView>;
  }

  validateMove<K extends keyof InferMoveInputMap<MoveRecord> & string>(
    moveId: K,
    input: InferMoveInputMap<MoveRecord>[K],
  ): EngineMoveValidationResult;
  validateMove(moveId: string, input: MoveInput): EngineMoveValidationResult;
  validateMove(moveId: string, input: MoveInput): EngineMoveValidationResult {
    return this.validateMoveForPlayer(
      this.resolveAuthoritativeActorPlayerId(),
      moveId,
      input,
      "judge",
    );
  }

  validateMoveForPlayer<K extends keyof InferMoveInputMap<MoveRecord> & string>(
    playerId: string,
    moveId: K,
    input: InferMoveInputMap<MoveRecord>[K],
    actorRole?: RuntimeActorRole,
  ): EngineMoveValidationResult;
  validateMoveForPlayer(
    playerId: string,
    moveId: string,
    input: MoveInput,
    actorRole?: RuntimeActorRole,
  ): EngineMoveValidationResult;
  validateMoveForPlayer(
    playerId: string,
    moveId: string,
    input: MoveInput,
    actorRole: RuntimeActorRole = "player",
  ): EngineMoveValidationResult {
    const command: CommandEnvelope = {
      commandID: `validate-${Date.now()}`,
      move: moveId as keyof InferMoveInputMap<MoveRecord> & string,
      input,
    };
    return this.runtime.validateCommand(
      command,
      playerId,
      this.runtime.getCurrentStateID(),
      actorRole,
      { logInvalid: false },
    );
  }

  executeMove<K extends keyof InferMoveInputMap<MoveRecord> & string>(
    moveId: K,
    input: InferMoveInputMap<MoveRecord>[K],
  ): EngineMoveExecutionResult;
  executeMove(moveId: string, input: MoveInput): EngineMoveExecutionResult;
  executeMove(moveId: string, input: MoveInput): EngineMoveExecutionResult {
    return this.executeMoveForPlayer(
      this.resolveAuthoritativeActorPlayerId(),
      moveId,
      input,
      "judge",
    );
  }

  executeMoveForPlayer<K extends keyof InferMoveInputMap<MoveRecord> & string>(
    playerId: string,
    moveId: K,
    input: InferMoveInputMap<MoveRecord>[K],
    actorRole?: RuntimeActorRole,
  ): EngineMoveExecutionResult;
  executeMoveForPlayer(
    playerId: string,
    moveId: string,
    input: MoveInput,
    actorRole?: RuntimeActorRole,
    options?: { sentByPlayer?: boolean },
  ): EngineMoveExecutionResult;
  /**
   * With `sentByPlayer` the input is what a player sent, passed on by the host, and is read as
   * on a connection: server-only moves are refused, ink they never saw can't be named by its
   * card id, and no answer or record tells whether a guessed id is right (CR 7.5.4).
   */
  executeMoveForPlayer(
    playerId: string,
    moveId: string,
    input: MoveInput,
    actorRole: RuntimeActorRole = "player",
    { sentByPlayer = false }: { sentByPlayer?: boolean } = {},
  ): EngineMoveExecutionResult {
    if (sentByPlayer && this.runtime.getRuntimeConfig().moves[moveId]?.clientForbidden) {
      return {
        success: false,
        reason: `Move '${moveId}' cannot be sent by a client`,
        code: "FORBIDDEN",
      };
    }
    const read = sentByPlayer
      ? this.readPlayerInput(playerId, input, moveId)
      : { input, namesHiddenCard: false };
    const refusal = (result: { error: string; errorCode: string }): EngineMoveExecutionResult =>
      read.namesHiddenCard
        ? { success: false, reason: HIDDEN_CARD_REFUSAL, code: "INVALID_MOVE" }
        : { success: false, reason: result.error, code: result.errorCode };
    const command: CommandEnvelope = {
      commandID: `server-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      move: moveId as keyof InferMoveInputMap<MoveRecord> & string,
      input,
    };
    if (this.headless) {
      return this.executeHeadlessMove(command, read, playerId, actorRole, refusal);
    }
    const previousState = this.runtime.getState();
    const previousStateID = this.runtime.getCurrentStateID();
    const runtimeSnapshotBeforeMove = this.runtime.createRuntimeSnapshot();
    const commandTimestamp = Date.now();
    const { result, droppedGuess } = this.processRead(read, (readInput) =>
      this.runtime.processCommand(
        { ...command, input: readInput },
        playerId,
        previousStateID,
        commandTimestamp,
        actorRole,
      ),
    );

    if (result.success) {
      const newStateID = this.runtime.getCurrentStateID();
      const newState = this.runtime.getState();
      const processedResult = this.withPacketAnimations(
        result,
        previousState,
        command,
        playerId,
        actorRole,
      );
      this.recordMoveTransition({
        input: droppedGuess ?? input,
        moveId,
        newState,
        newStateID,
        playerId,
        previousState,
        previousStateID,
        runtimeSnapshotBeforeMove,
        timestamp: commandTimestamp,
        transitionType: "move",
        undoable: result.undoable,
        actorRole,
      });
      this.broadcastStateUpdate(
        processedResult,
        newStateID,
        previousState,
        sentByPlayer ? playerId : undefined,
      );

      return { success: true, result: processedResult };
    }

    // TODO: Reply to sender with the error.
    return refusal(result);
  }

  /**
   * Headless variant of executeMoveForPlayer: same command processing, without
   * packet animations, history/undo bookkeeping or the transport broadcast.
   */
  private executeHeadlessMove(
    command: CommandEnvelope,
    read: PlayerInput,
    playerId: string,
    actorRole: RuntimeActorRole,
    refusal: (result: { error: string; errorCode: string }) => EngineMoveExecutionResult,
  ): EngineMoveExecutionResult {
    const { result } = this.processRead(read, (input) =>
      this.runtime.processCommand(
        { ...command, input },
        playerId,
        this.runtime.getCurrentStateID(),
        Date.now(),
        actorRole,
      ),
    );

    if (result.success) {
      this.notifyStateUpdate(this.runtime.getCurrentStateID());
      return {
        success: true,
        result: { ...result, undoable: false, processedCommand: command, animations: [] },
      };
    }

    return refusal(result);
  }

  enumerateMoves(): Array<keyof InferMoveInputMap<MoveRecord> & string> {
    const playerId = this.resolveAuthoritativeActorPlayerId();
    if (!playerId) {
      return [];
    }

    return this.runtime.enumerateMovesForPlayer(playerId, "judge") as Array<
      keyof InferMoveInputMap<MoveRecord> & string
    >;
  }

  enumerateMovesForPlayer(playerId: string): Array<keyof InferMoveInputMap<MoveRecord> & string> {
    return this.runtime.enumerateMovesForPlayer(playerId, "player") as Array<
      keyof InferMoveInputMap<MoveRecord> & string
    >;
  }

  getMoveHistory(limit?: number): EngineMoveHistoryEntry[] {
    return limit && limit > 0 ? this.moveHistory.slice(-limit) : [...this.moveHistory];
  }

  getActorContext(): EngineActorContext {
    return { role: "judge" };
  }

  onStateUpdate(handler: (stateID: number) => void): () => void {
    this.stateUpdateHandlers.push(handler);
    return () => {
      const index = this.stateUpdateHandlers.indexOf(handler);
      if (index !== -1) {
        this.stateUpdateHandlers.splice(index, 1);
      }
    };
  }

  async dispose(skipLogs?: boolean): Promise<void> {
    for (const transport of this.transports.values()) {
      await transport.disconnect(skipLogs);
    }
    this.transports.clear();
  }

  getRuntime(): MatchRuntime {
    return this.runtime;
  }

  getConnectedPlayerIds(): string[] {
    return Array.from(this.transports.keys());
  }

  getUndoStackSnapshot(): UndoStackEntry[] {
    return [...this.undoStack];
  }

  getTurnStartCheckpointSnapshot(): UndoStackEntry | null {
    return this.turnStartCheckpoint;
  }

  getTurnStartStateID(): number | null {
    return this.turnStartStateID;
  }

  restoreUndoStackSnapshot(stack: UndoStackEntry[] | null | undefined): void {
    this.undoStack = stack ? [...stack] : [];
  }

  restoreAuthoritativeSnapshot(snapshot: {
    state: MatchState;
    undoStack?: UndoStackEntry[];
    turnStartCheckpoint?: UndoStackEntry | null;
    turnStartStateID?: number | null;
  }): void {
    this.runtime.loadState(snapshot.state);
    this.moveHistory = [];
    this.undoStack = snapshot.undoStack ? [...snapshot.undoStack] : [];
    this.turnStartCheckpoint = snapshot.turnStartCheckpoint ?? null;
    this.turnStartStateID = snapshot.turnStartStateID ?? null;

    for (const connectedPlayerId of this.transports.keys()) {
      this.sendFullSync(connectedPlayerId);
    }

    this.notifyStateUpdate(this.runtime.getCurrentStateID());
  }

  private withPacketAnimations(
    result: Extract<CommandResult, { success: true }>,
    previousState: MatchState,
    command: CommandEnvelope,
    playerId: string,
    role: "player" | "judge",
  ): Extract<CommandResult, { success: true }> {
    return {
      ...result,
      processedCommand: command,
      animations: this.derivePacketAnimations(
        previousState,
        this.runtime.getState(),
        command,
        playerId,
        role,
      ),
    };
  }

  private derivePacketAnimations(
    previousState: MatchState,
    nextState: MatchState,
    command: CommandEnvelope,
    playerId: string,
    role: "player" | "judge",
  ) {
    const derivePacketAnimations = this.runtime.getRuntimeConfig().derivePacketAnimations;

    if (typeof derivePacketAnimations !== "function") {
      logger.warn("derivePacketAnimations is not a function; not deriving animations.");
      return [];
    }

    return [
      ...derivePacketAnimations({
        command,
        playerId,
        role,
        previousState,
        nextState,
        staticResources: this.staticResources,
      }),
    ];
  }

  private recordMoveTransition(args: {
    moveId: string;
    input?: MoveInput;
    playerId: string;
    previousState: MatchState;
    previousStateID: number;
    newState: MatchState;
    newStateID: number;
    runtimeSnapshotBeforeMove: RuntimeSnapshot;
    timestamp: number;
    transitionType: "move";
    undoable: boolean;
    actorRole: RuntimeActorRole;
  }): void {
    this.onStateTransition?.();
    const {
      actorRole,
      input,
      moveId,
      newState,
      newStateID,
      playerId,
      previousState,
      previousStateID,
      runtimeSnapshotBeforeMove,
      timestamp,
      transitionType,
      undoable,
    } = args;

    // Player commands and judge/server commands (forfeitGame) must both
    // appear in move history so adapters can persist an accepted-move record.
    this.moveHistory.push({
      moveId,
      input,
      playerId,
      role: actorRole,
      timestamp,
      stateID: newStateID,
      turnNumber: previousState.ctx.status.turn,
      transitionType,
      newStateID,
    });

    const joinsLastMove = this.extendingUndoStep && actorRole === "player" && undoable;
    if (!joinsLastMove) {
      this.updateUndoStackAfterMove({
        actorRole,
        moveId,
        newStateID,
        playerId,
        previousState,
        previousStateID,
        runtimeSnapshotBeforeMove,
        undoable,
      });
    }
    if (newState.ctx.status.turn !== previousState.ctx.status.turn) {
      this.turnStartStateID = newStateID;
      this.turnStartCheckpoint = null;
    } else if (joinsLastMove) {
      // Automatic triggers at the start of a turn come before the player's first move.
      if (previousStateID === this.turnStartStateID) {
        this.turnStartStateID = newStateID;
      }
    } else if (
      actorRole !== "player" ||
      !undoable ||
      (this.turnStartCheckpoint !== null && this.turnStartCheckpoint.playerId !== playerId)
    ) {
      this.turnStartStateID = null;
      this.turnStartCheckpoint = null;
    } else if (
      previousStateID === this.turnStartStateID &&
      resolveTurnOwnerId(previousState.ctx, previousState.G) === playerId
    ) {
      this.turnStartCheckpoint = this.undoStack.at(-1) ?? null;
    }
  }

  private updateUndoStackAfterMove(args: {
    actorRole: RuntimeActorRole;
    moveId: string;
    newStateID: number;
    playerId: string;
    previousState: MatchState;
    previousStateID: number;
    runtimeSnapshotBeforeMove: RuntimeSnapshot;
    undoable: boolean;
  }): void {
    const {
      actorRole,
      moveId,
      newStateID,
      playerId,
      previousState,
      previousStateID,
      runtimeSnapshotBeforeMove,
      undoable,
    } = args;

    if (actorRole !== "player" || !undoable) {
      this.undoStack = [];
      return;
    }

    const nextEntry: UndoStackEntry = {
      stateID: previousStateID,
      playerId,
      state: previousState,
      runtimeSnapshot: runtimeSnapshotBeforeMove,
      undoneStateID: newStateID,
      undoneMoveId: moveId,
    };
    const topEntry = this.undoStack.at(-1);

    this.undoStack =
      topEntry && topEntry.playerId !== playerId ? [nextEntry] : [...this.undoStack, nextEntry];

    if (this.undoStack.length > ServerEngine.UNDO_STACK_MAX_ENTRIES) {
      this.undoStack = this.undoStack.slice(-ServerEngine.UNDO_STACK_MAX_ENTRIES);
    }
  }

  private notifyStateUpdate(stateID: number): void {
    for (const handler of this.stateUpdateHandlers) {
      handler(stateID);
    }
  }
}
