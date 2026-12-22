import {
  createPlayerId,
  getLorcanaServerAuthoritativeSnapshot,
  loadLorcanaServerAuthoritativeSnapshot,
  buildLorcanaCoconutMatchRules,
  LORCANA_COCONUT_PRESET,
  LORCANA_POD_PRESET,
  LorcanaServer,
  pickLorcanaCoconutStartingPlayer,
  pickLorcanaPodStartingPlayer,
  type LorcanaEngineInit,
  type LorcanaMatchRulesInput,
  type LorcanaServerAuthoritativeSnapshot,
  type Player,
} from "@tcg/lorcana-engine";
import { fromDeckToCardInstances } from "@tcg/lorcana-cards";
import { allCoconutsById } from "@tcg/lorcana-cards/cards/coconut";
import { getLorcanaCoconutCardCatalogSync } from "@tcg/lorcana-cards/cards/coconut/catalog";
import { getLorcanaCardCatalogSync } from "@tcg/lorcana-cards/cards/sync";
import type { CardsMaps } from "@tcg/shared/game-adapter";
import type {
  EngineSnapshot,
  ServerEngineCreateInput,
  ServerEngineRestoreContext,
  ServerGameEngine,
  TimeControlConfig,
} from "@tcg/shared/game-engine";
import { LorcanaServerEngine } from "./lorcana-server-engine";

/** Most seats a Lorcana match accepts: two players, or a 3-4 player multiplayer game (CR 9.1). */
export const LORCANA_MAX_SEATS = 4;

/**
 * Lorcana create input: the universal {@link ServerEngineCreateInput} plus
 * optional multiplayer seats and match rules. A 2-player caller passes the
 * universal shape unchanged.
 */
export interface LorcanaServerEngineCreateInput extends ServerEngineCreateInput {
  /**
   * Every seat in turn order (CR 2.1.3: clockwise from the starting player),
   * 2 to {@link LORCANA_MAX_SEATS} distinct ids. Must start with
   * `player1Id`, `player2Id`. Omitted: the two seats `player1Id`, `player2Id`.
   */
  playerIds?: readonly string[];
  /** Match-level rules (e.g. Pack Rush, CR 10.2) forwarded to the engine. Omitted: the normal game. */
  matchRules?: LorcanaMatchRulesInput;
  /**
   * A match preset. `"pod"` ({@link LORCANA_POD_PRESET}): 3-4 seats, the normal
   * rules (20 lore, no `matchRules`), and a starting player picked at random
   * from `seed` (CR 2.2.1.1), so the game opens at the mulligan with no
   * first-player choice. Not combinable with `matchRules` or
   * `firstPlayerChooserId`.
   *
   * `"coconut"` ({@link LORCANA_COCONUT_PRESET}): as the pod, but 25 lore to win
   * and each seat's Coconut. `matchRules` must be exactly
   * `{ coconut: { cardIds, collectionCardIds? } }` naming a Coconut for every seat
   * (`withCoconuts` builds it and the matching `cardsMaps`); the preset adds the lore goal. Not combinable with `firstPlayerChooserId`. Omitted: no preset.
   */
  preset?: typeof LORCANA_POD_PRESET.id | typeof LORCANA_COCONUT_PRESET.id;
}

/**
 * Lorcana restore context: the universal {@link ServerEngineRestoreContext}
 * plus the seats of a multiplayer match (same rules as
 * {@link LorcanaServerEngineCreateInput.playerIds}).
 */
export interface LorcanaServerEngineRestoreContext extends ServerEngineRestoreContext {
  playerIds?: readonly string[];
}

/**
 * The seat list of a match: `playerIds` when given, else the two universal
 * seats. Throws on a list that is too short or long, repeats a seat, or does
 * not start with `player1Id`, `player2Id`.
 */
export function resolveLorcanaSeatIds(input: {
  player1Id: string;
  player2Id: string;
  playerIds?: readonly string[];
}): string[] {
  const seats = input.playerIds ? [...input.playerIds] : [input.player1Id, input.player2Id];
  if (seats.length < 2 || seats.length > LORCANA_MAX_SEATS) {
    throw new Error(
      `Lorcana adapter: a match has 2 to ${LORCANA_MAX_SEATS} seats, got ${seats.length}`,
    );
  }
  if (new Set(seats).size !== seats.length) {
    throw new Error(`Lorcana adapter: seat ids must be distinct, got [${seats.join(", ")}]`);
  }
  if (seats[0] !== input.player1Id || seats[1] !== input.player2Id) {
    throw new Error(
      `Lorcana adapter: playerIds must start with player1Id ("${input.player1Id}") ` +
        `and player2Id ("${input.player2Id}"), got [${seats.join(", ")}]`,
    );
  }
  return seats;
}

/**
 * Lorcana implementation of the {@link GameAdapter.createServerEngine} hook.
 * Wires the play module's generic create-input into a {@link LorcanaServer}
 * and wraps the result in the game-agnostic {@link ServerGameEngine}.
 */
export async function lorcanaCreateServerEngine(
  input: LorcanaServerEngineCreateInput,
): Promise<ServerGameEngine> {
  const seats = resolveLorcanaSeatIds(input);
  const preset = resolvePreset(input, seats);
  const podStartingPlayer = preset?.startingPlayer;
  const matchRules = preset ? preset.matchRules : input.matchRules;
  const players: Player[] = seats.map((id) => ({ id }));
  // Series rule: when the play module designates a chooser (loser of the
  // most recent decisive game in a best-of-N), that player gets the
  // chooseWhoGoesFirst privilege. Game 1 has no designation, so we fall
  // back to a coin flip (a uniform draw among the seats). We refuse a
  // chooser id that is no seat — silently coercing one would produce a
  // "player" the engine has no record of and break the setup phase.
  if (input.firstPlayerChooserId !== undefined && !seats.includes(input.firstPlayerChooserId)) {
    throw new Error(
      seats.length === 2
        ? `lorcanaCreateServerEngine: firstPlayerChooserId "${input.firstPlayerChooserId}" ` +
            `must match player1Id ("${input.player1Id}") or player2Id ("${input.player2Id}")`
        : `lorcanaCreateServerEngine: firstPlayerChooserId "${input.firstPlayerChooserId}" ` +
            `must match one of the seats [${seats.join(", ")}]`,
    );
  }
  const goingFirst = createPlayerId(
    podStartingPlayer ??
      input.firstPlayerChooserId ??
      seats[Math.floor(Math.random() * seats.length)]!,
  );
  const init: LorcanaEngineInit = {
    seed: input.seed,
    cardsMaps: input.cardsMaps,
    matchID: input.matchID,
    gameID: input.gameID,
    players,
    cardCatalog: catalogFor(input.cardsMaps),
    goingFirst,
    capturePatches: true,
    timeControl: toLorcanaTimeControl(input.timeControl),
    ...(matchRules ? { matchRules } : {}),
  };
  const engine = new LorcanaServer({ ...init, players });
  if (podStartingPlayer !== undefined) {
    // Pod or Coconut: the randomly picked starting player is the first player; no one chooses.
    const chosen = engine.chooseFirstPlayer(goingFirst, goingFirst);
    if (!chosen.success) {
      throw new Error(`lorcanaCreateServerEngine: pod starting player refused (${chosen.error})`);
    }
  }
  return new LorcanaServerEngine(engine);
}

/** The normal card catalog, or the one that also has the Coconuts when the match has one. */
function catalogFor(cardsMaps: CardsMaps): LorcanaEngineInit["cardCatalog"] {
  const hasCoconut = Object.values(cardsMaps.cardInstances).some((id) => id in allCoconutsById);
  return hasCoconut ? getLorcanaCoconutCardCatalogSync() : getLorcanaCardCatalogSync();
}

/**
 * The preset's starting player and match rules, or `undefined` without a
 * preset. Throws on an unknown preset, a seat count outside 3-4, or options the
 * preset replaces.
 */
function resolvePreset(
  input: LorcanaServerEngineCreateInput,
  seats: readonly string[],
): { startingPlayer: string; matchRules: LorcanaMatchRulesInput | undefined } | undefined {
  if (input.preset === undefined) {
    return undefined;
  }
  if (input.preset === LORCANA_COCONUT_PRESET.id) {
    return resolveCoconutPreset(input, seats);
  }
  if (input.preset !== LORCANA_POD_PRESET.id) {
    throw new Error(`Lorcana adapter: unknown match preset "${String(input.preset)}"`);
  }
  if (input.matchRules !== undefined) {
    throw new Error("Lorcana adapter: the pod preset plays the normal rules; omit matchRules");
  }
  if (input.firstPlayerChooserId !== undefined) {
    throw new Error(
      "Lorcana adapter: the pod preset picks the starting player at random; omit firstPlayerChooserId",
    );
  }
  return { startingPlayer: pickLorcanaPodStartingPlayer(input.seed, seats), matchRules: undefined };
}

/** The Coconut preset: 25 lore, each seat's Coconut from `matchRules.coconut`, random starting player. */
function resolveCoconutPreset(
  input: LorcanaServerEngineCreateInput,
  seats: readonly string[],
): { startingPlayer: string; matchRules: LorcanaMatchRulesInput } {
  const extra = Object.keys(input.matchRules ?? {}).filter((key) => key !== "coconut");
  if (!input.matchRules?.coconut || extra.length > 0) {
    throw new Error(
      "Lorcana adapter: the coconut preset takes matchRules { coconut: { cardIds } } only",
    );
  }
  if (input.firstPlayerChooserId !== undefined) {
    throw new Error(
      "Lorcana adapter: the coconut preset picks the starting player at random; omit firstPlayerChooserId",
    );
  }
  for (const [seat, cardId] of Object.entries(input.matchRules.coconut.cardIds)) {
    const definitionId = input.cardsMaps.cardInstances[cardId];
    if (definitionId === undefined || !(definitionId in allCoconutsById)) {
      throw new Error(`Lorcana adapter: ${cardId} of ${seat} is not a Coconut`);
    }
  }
  return {
    startingPlayer: pickLorcanaCoconutStartingPlayer(input.seed, seats),
    matchRules: buildLorcanaCoconutMatchRules(
      seats,
      input.matchRules.coconut.cardIds,
      input.matchRules.coconut.collectionCardIds,
    ),
  };
}

/**
 * Lorcana implementation of {@link GameAdapter.serializeEngine}.
 * Builds the persistence envelope using the engine's authoritative snapshot.
 */
export function lorcanaSerializeEngine(
  engine: ServerGameEngine,
  cardsMaps: CardsMaps,
): EngineSnapshot {
  const lorcana = unwrap(engine);
  const auth = getLorcanaServerAuthoritativeSnapshot(lorcana, normalizeCardsMaps(cardsMaps));
  return {
    gameSlug: "lorcana",
    state: auth.state,
    historyLength: 0,
    cardsMaps: auth.cardsMaps,
    metadata: {
      undoStack: auth.undoStack,
      turnStartCheckpoint: auth.turnStartCheckpoint,
      turnStartStateID: auth.turnStartStateID,
    },
  };
}

/**
 * Lorcana implementation of {@link GameAdapter.restoreEngine}.
 */
export async function lorcanaRestoreEngine(
  snapshot: EngineSnapshot,
  context: LorcanaServerEngineRestoreContext,
): Promise<ServerGameEngine> {
  const cardsMaps =
    normalizeOptionalCardsMaps(snapshot.cardsMaps) ?? buildCardsMapsFromHistoricDecks(context);
  if (!cardsMaps) {
    throw new Error("Cannot restore Lorcana engine: missing cardsMaps and historic decks");
  }

  const undoStack = extractUndoStack(snapshot.metadata);
  const turnStartCheckpoint = extractUndoStack({
    undoStack:
      snapshot.metadata &&
      typeof snapshot.metadata === "object" &&
      "turnStartCheckpoint" in snapshot.metadata &&
      snapshot.metadata.turnStartCheckpoint !== null
        ? [snapshot.metadata.turnStartCheckpoint]
        : [],
  })?.[0];
  const turnStartStateID =
    snapshot.metadata &&
    typeof snapshot.metadata === "object" &&
    "turnStartStateID" in snapshot.metadata &&
    typeof snapshot.metadata.turnStartStateID === "number" &&
    Number.isInteger(snapshot.metadata.turnStartStateID)
      ? snapshot.metadata.turnStartStateID
      : null;
  const cardCatalog = catalogFor(cardsMaps);
  const players = resolveLorcanaSeatIds(context).map((id) => ({ id: createPlayerId(id) }));

  const lorcanaServer = loadLorcanaServerAuthoritativeSnapshot(
    {
      state: snapshot.state as LorcanaServerAuthoritativeSnapshot["state"],
      cardsMaps,
      ...(undoStack ? { undoStack } : {}),
      turnStartCheckpoint: turnStartCheckpoint ?? null,
      turnStartStateID,
    },
    cardCatalog,
    undefined,
    players,
  );

  return new LorcanaServerEngine(lorcanaServer);
}

/**
 * Lorcana implementation of {@link GameAdapter.extractCardsMapsFromSnapshot}.
 */
export function lorcanaExtractCardsMapsFromSnapshot(snapshot: EngineSnapshot): CardsMaps {
  return normalizeOptionalCardsMaps(snapshot.cardsMaps) ?? emptyCardsMaps();
}

/**
 * Translate the universal {@link TimeControlConfig} into Lorcana's native
 * `LorcanaEngineInit["timeControl"]` discriminated union.
 *
 * Universal fields cover most of Lorcana's clock parameters; Lorcana-specific
 * fields (delayMs, graceMs, resetTimeOnSkipMs, etc.) flow through the
 * `extras` slot. Lorcana doesn't ship a `priority` clock mode today — we
 * reject it loudly here rather than silently fall back to `none`.
 */
function toLorcanaTimeControl(
  config: TimeControlConfig | undefined,
): LorcanaEngineInit["timeControl"] {
  if (!config || config.mode === "none") {
    return { mode: "none" };
  }
  if (config.mode === "chess") {
    const extras = (config.extras ?? {}) as {
      delayMs?: number;
      graceMs?: number;
      resetTimeOnSkipMs?: number;
    };
    return {
      mode: "chess",
      config: {
        initialReserveMs: config.initialReserveMs,
        incrementMs: config.incrementMs ?? 0,
        delayMs: config.delayMs ?? extras.delayMs ?? 0,
        graceMs: config.graceMs ?? extras.graceMs ?? 0,
        resetTimeOnSkipMs: extras.resetTimeOnSkipMs ?? 0,
        lossPolicy: config.lossPolicy ?? "lose-on-time",
        ...(config.maxDecisionTimeMs !== undefined
          ? { maxDecisionTimeMs: config.maxDecisionTimeMs }
          : {}),
      },
    };
  }
  if (config.mode === "dynamic") {
    // Lorcana's dynamic clock takes a richer config than the universal
    // shape models (reserveCapMs, resetTimeOnSkipMs, graceMs,
    // maxDecisionTimeMs). The adapter pulls those out of `extras` so the
    // universal shape stays game-agnostic.
    const extras = (config.extras ?? {}) as {
      reserveCapMs?: number;
      resetTimeOnSkipMs?: number;
      graceMs?: number;
      maxDecisionTimeMs?: number;
    };
    return {
      mode: "dynamic",
      config: {
        initialReserveMs: config.initialReserveMs,
        reserveCapMs: extras.reserveCapMs ?? config.initialReserveMs,
        perActionBonusMs: config.perActionBonusMs ?? 0,
        perTurnPassBonusMs: config.turnPassBonusMs ?? 0,
        resetTimeOnSkipMs: extras.resetTimeOnSkipMs ?? 0,
        graceMs: extras.graceMs ?? 0,
        maxDecisionTimeMs: extras.maxDecisionTimeMs ?? config.initialReserveMs,
      } as never,
    };
  }
  // mode === "priority" — not supported by the Lorcana engine yet.
  throw new Error(
    `Lorcana adapter does not support time-control mode "${config.mode}". ` +
      `Supported modes: "none", "chess", "dynamic".`,
  );
}

function unwrap(engine: ServerGameEngine): LorcanaServer {
  if (engine instanceof LorcanaServerEngine) return engine.engine;
  throw new Error(
    "Lorcana adapter received a ServerGameEngine that is not a LorcanaServerEngine. " +
      "This indicates a wiring bug in the game-server.",
  );
}

function normalizeCardsMaps(value: unknown): CardsMaps {
  return normalizeOptionalCardsMaps(value) ?? emptyCardsMaps();
}

function emptyCardsMaps(): CardsMaps {
  return { cardInstances: {}, owners: {} };
}

function normalizeOptionalCardsMaps(value: unknown): CardsMaps | undefined {
  if (!value || typeof value !== "object") return undefined;
  const candidate = value as Partial<CardsMaps>;
  return {
    cardInstances:
      candidate.cardInstances && typeof candidate.cardInstances === "object"
        ? { ...candidate.cardInstances }
        : {},
    owners:
      candidate.owners && typeof candidate.owners === "object"
        ? Object.fromEntries(
            Object.entries(candidate.owners).map(([ownerId, instanceIds]) => [
              ownerId,
              Array.isArray(instanceIds) ? [...instanceIds] : [],
            ]),
          )
        : {},
  };
}

function extractUndoStack(
  metadata: unknown,
): LorcanaServerAuthoritativeSnapshot["undoStack"] | undefined {
  if (!metadata || typeof metadata !== "object") return undefined;
  const candidate = (metadata as { undoStack?: unknown }).undoStack;
  if (!Array.isArray(candidate)) return undefined;

  const entries = candidate.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const e = entry as Partial<
      NonNullable<LorcanaServerAuthoritativeSnapshot["undoStack"]>[number]
    >;
    if (
      typeof e.stateID !== "number" ||
      typeof e.playerId !== "string" ||
      !e.state ||
      typeof e.state !== "object" ||
      !e.runtimeSnapshot ||
      typeof e.runtimeSnapshot !== "object" ||
      typeof e.undoneStateID !== "number"
    ) {
      return [];
    }
    return [
      {
        stateID: e.stateID,
        playerId: e.playerId,
        state: e.state as LorcanaServerAuthoritativeSnapshot["state"],
        runtimeSnapshot: e.runtimeSnapshot as NonNullable<
          LorcanaServerAuthoritativeSnapshot["undoStack"]
        >[number]["runtimeSnapshot"],
        undoneStateID: e.undoneStateID,
        ...(typeof e.undoneMoveId === "string" ? { undoneMoveId: e.undoneMoveId } : {}),
      },
    ];
  });

  return entries.length === candidate.length ? entries : undefined;
}

function buildCardsMapsFromHistoricDecks(
  context: ServerEngineRestoreContext,
): CardsMaps | undefined {
  if (!context.historicDecks) return undefined;
  return fromDeckToCardInstances([
    {
      owner: context.player1Id,
      deck: context.historicDecks.player1Deck.map((entry) => ({
        cardId: entry.cardPublicId,
        qty: entry.quantity,
      })),
    },
    {
      owner: context.player2Id,
      deck: context.historicDecks.player2Deck.map((entry) => ({
        cardId: entry.cardPublicId,
        qty: entry.quantity,
      })),
    },
  ]);
}
