/**
 * Reusable match templates for seeded simulations.
 *
 * A simulation plays many games with the same two decks. Everything that
 * depends only on the decks and the card catalog (the cards maps, the
 * immutable static resources) is built once by the template and shared by
 * every server it creates; each server still owns its whole game state, so
 * games from one template are independent of each other and may be
 * interleaved.
 */

import type { CardCatalog, MatchStaticResources, Player, PlayerId } from "#core";
import { resolveLorcanaStaticResources, type LorcanaCardsMaps } from "../engine-initialization";
import { LorcanaServer } from "../lorcana-server";
import type { LorcanaMatchRulesInput } from "../types";
import type { FastRolloutOptions, FastRolloutResult } from "./fast-rollout";
import { createGameTelemetryCollector, type HeadlessGameTelemetry } from "./game-telemetry";

/** One seat's deck: definition ids, one entry per copy. */
export interface LorcanaMatchTemplateDeck {
  playerId: PlayerId;
  cards: readonly string[];
}

export interface LorcanaMatchTemplateOptions {
  cardCatalog: CardCatalog;
  /**
   * The decks, one per seat. Instance ids are deterministic:
   * `${playerId}-${index}` in deck order. Give `decks` or `cardsMaps`.
   */
  decks?: readonly LorcanaMatchTemplateDeck[];
  /** Explicit cards maps instead of `decks`; seats follow the `owners` key order. */
  cardsMaps?: LorcanaCardsMaps;
  /** Match-level rule options applied to every game (see `LorcanaEngineInit.matchRules`). */
  matchRules?: LorcanaMatchRulesInput;
  /** Create headless servers (see `LorcanaEngineInit.headless`). Default true. */
  headless?: boolean;
}

export interface LorcanaMatchTemplateServerOptions {
  /** The game's rules seed (shuffles and every other engine draw). */
  seed: string | number;
  /** The player who chooses who goes first. Default: the first seat. */
  goingFirst?: PlayerId;
  /**
   * Default: a match id unique to this template and game. Games that are alive
   * at the same time must have distinct match ids (engine caches are keyed by
   * it), so only pass one you know is unique.
   */
  matchID?: string;
  /** Default: derived from the match id. */
  gameID?: string;
}

/** One seeded game from a template: rollout options plus the game's setup. */
export interface LorcanaMatchTemplateRunOptions
  extends LorcanaMatchTemplateServerOptions, Omit<FastRolloutOptions, "seed"> {
  /** The player who goes first. Default: the player who chooses (`goingFirst`). */
  firstPlayer?: PlayerId;
  /** Seeds the rollout policy. Default: `seed`. */
  rolloutSeed?: string | number;
  /**
   * Collect a per-game telemetry summary (see `createGameTelemetryCollector`).
   * It names both players' cards: for self-play simulations only.
   */
  telemetry?: boolean;
}

export interface LorcanaMatchTemplateGameResult {
  server: LorcanaServer;
  rollout: FastRolloutResult;
  telemetry?: HeadlessGameTelemetry;
}

export interface LorcanaMatchTemplate {
  readonly cardCatalog: CardCatalog;
  /** Frozen; shared by every server of the template. */
  readonly cardsMaps: Readonly<LorcanaCardsMaps>;
  /** Built once; shared by every server of the template. */
  readonly staticResources: MatchStaticResources;
  readonly players: readonly Player[];
  readonly headless: boolean;
  readonly matchRules?: LorcanaMatchRulesInput;
  /**
   * A fresh server for one game, before the first-player choice (the same
   * starting point as `new LorcanaServer`). It reuses the template's static
   * resources; its game state is its own.
   */
  createServer(options: LorcanaMatchTemplateServerOptions): LorcanaServer;
  /**
   * Play one seeded game: a fresh server, the first-player choice, then
   * `fastRollout` (mulligans included) until the game ends or a rollout limit
   * stops it. With `telemetry: true` the result carries the game's summary.
   */
  runGame(
    options: LorcanaMatchTemplateRunOptions & { telemetry: true },
  ): LorcanaMatchTemplateGameResult & { telemetry: HeadlessGameTelemetry };
  runGame(options: LorcanaMatchTemplateRunOptions): LorcanaMatchTemplateGameResult;
}

let templateSequence = 0;

function freezeCardsMaps(cardsMaps: LorcanaCardsMaps): Readonly<LorcanaCardsMaps> {
  const owners: Record<string, string[]> = {};
  for (const [ownerId, instanceIds] of Object.entries(cardsMaps.owners)) {
    owners[ownerId] = Object.freeze([...instanceIds]) as string[];
  }
  return Object.freeze({
    cardInstances: Object.freeze({ ...cardsMaps.cardInstances }),
    owners: Object.freeze(owners),
  });
}

function cardsMapsFromDecks(decks: readonly LorcanaMatchTemplateDeck[]): LorcanaCardsMaps {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = {};
  for (const deck of decks) {
    if (owners[deck.playerId]) {
      throw new Error(`createLorcanaMatchTemplate: duplicate deck for player '${deck.playerId}'`);
    }
    owners[deck.playerId] = deck.cards.map((definitionId, index) => {
      const instanceId = `${deck.playerId}-${index}`;
      cardInstances[instanceId] = definitionId;
      return instanceId;
    });
  }
  return { cardInstances, owners };
}

/**
 * Build the per-deck resources once for many seeded games with the same decks:
 * cards maps (deterministic instance ids) and static resources. Each
 * `createServer` call then skips rebuilding them. Servers are headless unless
 * `headless: false`.
 */
export function createLorcanaMatchTemplate(
  options: LorcanaMatchTemplateOptions,
): LorcanaMatchTemplate {
  if ((options.decks === undefined) === (options.cardsMaps === undefined)) {
    throw new Error("createLorcanaMatchTemplate: give exactly one of decks or cardsMaps");
  }
  const cardsMaps = freezeCardsMaps(
    options.decks ? cardsMapsFromDecks(options.decks) : (options.cardsMaps as LorcanaCardsMaps),
  );
  const players: Player[] = Object.keys(cardsMaps.owners).map((id) => ({ id: id as PlayerId }));
  if (players.length === 0) {
    throw new Error("createLorcanaMatchTemplate: no players");
  }
  const { cardCatalog, matchRules } = options;
  const staticResources = resolveLorcanaStaticResources({ cardsMaps, cardCatalog });
  const headless = options.headless ?? true;
  const templateId = `lorcana-template-${++templateSequence}`;
  let gameSequence = 0;

  const createServer = (serverOptions: LorcanaMatchTemplateServerOptions): LorcanaServer => {
    gameSequence += 1;
    const matchID = serverOptions.matchID ?? `${templateId}-match-${gameSequence}`;
    return new LorcanaServer({
      seed: String(serverOptions.seed),
      matchID,
      gameID: serverOptions.gameID ?? `${matchID}-game`,
      goingFirst: serverOptions.goingFirst ?? (players[0]!.id as PlayerId),
      cardCatalog,
      players: players.map((player) => ({ ...player })),
      cardsMaps,
      staticResources,
      reuseStaticResources: true,
      ...(matchRules ? { matchRules } : {}),
      headless,
    });
  };

  const runGame = (runOptions: LorcanaMatchTemplateRunOptions): LorcanaMatchTemplateGameResult => {
    const {
      seed,
      goingFirst,
      matchID,
      gameID,
      firstPlayer,
      rolloutSeed,
      telemetry,
      ...rolloutOptions
    } = runOptions;
    const server = createServer({ seed, goingFirst, matchID, gameID });
    const collector = telemetry ? createGameTelemetryCollector() : undefined;
    collector?.attach(server);
    const chooser = goingFirst ?? (players[0]!.id as PlayerId);
    const chosen = server.chooseFirstPlayer(chooser, firstPlayer ?? chooser);
    if (!chosen.success) {
      throw new Error(`runGame: first-player choice refused (${chosen.error})`);
    }
    const rollout = server.fastRollout({ ...rolloutOptions, seed: rolloutSeed ?? seed });
    return {
      server,
      rollout,
      ...(collector ? { telemetry: collector.summarize(rollout.stopReason) } : {}),
    };
  };

  return {
    cardCatalog,
    cardsMaps,
    staticResources,
    players,
    headless,
    ...(matchRules ? { matchRules } : {}),
    createServer,
    runGame: runGame as LorcanaMatchTemplate["runGame"],
  };
}
