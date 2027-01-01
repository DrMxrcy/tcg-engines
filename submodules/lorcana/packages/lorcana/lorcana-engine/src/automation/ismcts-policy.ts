/**
 * Information-set Monte Carlo tree search (ISMCTS) with determinization: an
 * opt-in, stronger policy for headless games and move hints.
 *
 * At one decision the acting seat cannot see the opponents' hands, any deck
 * order (its own included) or face-down cards it has no reveal for. Each
 * iteration deals those hidden cards at random, consistent with what the seat
 * can see (a determinization), picks one of the seat's candidates by UCB1,
 * applies it on a separate server built from the sampled state, and plays a
 * short seeded rollout. The candidate with the most visits is chosen.
 *
 * This is root-level ISMCTS: one flat UCB1 bandit over the actor's current
 * moves, shared by every determinization; moves after the root are played by
 * the rollout policy, not searched.
 *
 * The real server is only read. Its hidden cards never decide a sample: the
 * pool dealt into the hidden slots is each owner's cards minus the ones the
 * seat can see, sorted by instance id, and only the seed orders it. A copy
 * keeps no more of a hidden slot than the seat's view shows (zone, position,
 * owner, ready/exerted), drops reveals the seat cannot see, and is untimed.
 * Every random draw comes from `createFastRolloutRandom`; no Math.random, no
 * clock (a copy has time control "none", so its commands never settle clocks).
 */

import type { MatchStaticResources, PlayerId } from "#core";
import type { LorcanaCardsMaps } from "../engine-initialization";
import type { LorcanaEngineInit, LorcanaServer } from "../lorcana-server";
import { filterPlayersInGame } from "../runtime-moves/state/player-removal";
import type { LorcanaG, LorcanaMatchState } from "../types";
import {
  createFastRolloutRandom,
  type FastRolloutIsmctsPolicy,
  type FastRolloutPolicy,
  type FastRolloutResult,
} from "./fast-rollout";
import type { AutomatedActionCandidate, AutomatedActionEnumerationOptions } from "./types";

/** A root move of the search: a candidate, or passing the turn. */
export type IsmctsChoice = AutomatedActionCandidate | "pass";

export interface IsmctsSearchOptions {
  /** Sampled playouts for this decision. */
  iterations: number;
  /** Seeds the search together with the public decision context. Default 0. */
  seed?: number | string;
  /** Turns each playout covers, the current turn included. Default 6. */
  rolloutMaxTurns?: number;
  /** How playouts pick their moves. Default `random`. */
  rolloutPolicy?: "random" | "first";
  /** UCB1 exploration constant. Default 1.4. */
  exploration?: number;
  /**
   * The actor's candidates, in order. Default: enumerated on the server
   * (`ordering: "enumeration"`). The chosen candidate is one of these objects.
   */
  candidates?: readonly AutomatedActionCandidate[];
  /** Forwarded to candidate enumeration (root and playouts). */
  searchCaps?: AutomatedActionEnumerationOptions["searchCaps"];
}

/** Search statistics of one root move. */
export interface IsmctsChoiceStats {
  choice: IsmctsChoice;
  visits: number;
  /** Mean playout reward in [0, 1] for the actor; 0 without a visit. */
  meanReward: number;
}

export interface IsmctsMoveResult {
  /** The seat that decides; absent when no actor could be resolved. */
  actorId?: PlayerId;
  /** The most-visited root move (ties: the first in enumeration order). */
  choice: IsmctsChoice;
  /**
   * Every legal root move in enumeration order, `"pass"` last (left out when
   * passing was refused). Empty when there was nothing to search.
   */
  stats: IsmctsChoiceStats[];
  /** Playouts run. */
  iterations: number;
}

const DEFAULT_ROLLOUT_MAX_TURNS = 6;
const DEFAULT_EXPLORATION = 1.4;
const DEFAULT_LORE_TO_WIN = 20;

/**
 * A position the acting seat cannot identify, with only what the seat's view
 * shows of it: the owner of its card and its projected metadata.
 */
interface HiddenSlot {
  zoneId: string;
  index: number;
  ownerId: string;
  /** The view's metadata for the slot (a face-down card's ready/exerted), if any. */
  meta?: Record<string, unknown>;
}

interface HiddenInformation {
  slots: HiddenSlot[];
  /** Per owner: the cards to deal into that owner's hidden slots, sorted by instance id. */
  pools: Map<string, string[]>;
  /** The reveal windows the seat can see, limited to the cards it can see. */
  reveals: LorcanaMatchState["ctx"]["zones"]["reveals"]["active"];
}

/**
 * The hidden slots and the card pools for `actorId`, from the actor's own
 * filtered view: a card is known when the view names it (public zones, the
 * actor's hand, reveals visible to it). Every other position is a slot.
 */
function readHiddenInformation(
  server: LorcanaServer,
  actorId: PlayerId,
  cardsMaps: LorcanaCardsMaps,
): HiddenInformation {
  const isInstance = (id: string) => Object.hasOwn(cardsMaps.cardInstances, id);
  const view = server.getRuntime().getFilteredView({ role: "player", playerID: actorId });
  const known = new Set<string>();
  const visible = view.ctx.zones.private;
  if (visible) {
    for (const ids of Object.values(visible.zoneCards)) {
      for (const id of ids) {
        if (isInstance(id)) known.add(id);
      }
    }
    for (const id of Object.keys(visible.cardIndex)) {
      if (isInstance(id)) known.add(id);
    }
  }

  const zones = (server.getState() as LorcanaMatchState).ctx.zones.private;
  const slots: HiddenSlot[] = [];
  const unknownByOwner = new Map<string, Set<string>>();
  for (const zoneId of Object.keys(zones.zoneCards).sort()) {
    const ids = zones.zoneCards[zoneId] ?? [];
    const zoneOwner = zoneId.split(":", 2)[1] ?? "";
    for (let index = 0; index < ids.length; index += 1) {
      const id = ids[index] as string;
      if (known.has(id)) continue;
      // A face-down public slot shows up in the view under a projection id
      // with its index entry and projected metadata; a private or secret
      // zone's slot shows nothing, so its owner is the zone's.
      const viewId = visible?.zoneCards[zoneId]?.[index];
      const projected = viewId !== undefined && !isInstance(viewId) ? viewId : undefined;
      const ownerId = String(
        (projected !== undefined ? visible?.cardIndex[projected]?.ownerID : undefined) ?? zoneOwner,
      );
      const meta = projected !== undefined ? visible?.cardMeta[projected] : undefined;
      slots.push({
        zoneId,
        index,
        ownerId,
        ...(meta && Object.keys(meta).length > 0
          ? { meta: structuredClone(meta) as Record<string, unknown> }
          : {}),
      });
      let unknown = unknownByOwner.get(ownerId);
      if (!unknown) {
        unknown = new Set();
        unknownByOwner.set(ownerId, unknown);
      }
      unknown.add(id);
    }
  }

  // The pool is a set the actor can work out: all of an owner's cards minus
  // the ones it sees. For the opponent that is its full unseen deck list, so
  // the search assumes an open deck list; only where each card is stays hidden. Sorting it by instance id drops where each card is and
  // any dependence on deck-list order. It is never taken from the slots
  // themselves: that set would tell the search which cards are hidden. When
  // the pool is larger than the slots (an unseen card sits outside every
  // zone), the seeded shuffle decides which of them are dealt; a pool smaller
  // than its slots cannot be sampled without real slot contents, so it throws.
  const pools = new Map<string, string[]>();
  for (const ownerId of [...unknownByOwner.keys()].sort()) {
    const slotCards = unknownByOwner.get(ownerId) as Set<string>;
    const unseen = (cardsMaps.owners[ownerId] ?? []).filter((id) => !known.has(id));
    if (unseen.length < slotCards.size) {
      throw new Error(
        `determinization: '${ownerId}' has ${unseen.length} unseen cards for ${slotCards.size} hidden slots`,
      );
    }
    pools.set(ownerId, unseen.toSorted());
  }

  const reveals = (view.ctx.zones.reveals?.active ?? []).flatMap((window) => {
    const cardIDs = window.cardIDs.filter((id) => known.has(id));
    if (cardIDs.length === 0) return [];
    const revealedInZone = window.revealedInZone
      ? Object.fromEntries(Object.entries(window.revealedInZone).filter(([id]) => known.has(id)))
      : undefined;
    return [structuredClone({ ...window, cardIDs, ...(revealedInZone ? { revealedInZone } : {}) })];
  });
  return { slots, pools, reveals };
}

/** `value` with every string and key found in `relabel` replaced. */
export function relabelIds(value: unknown, relabel: ReadonlyMap<string, string>): unknown {
  if (typeof value === "string") return relabel.get(value) ?? value;
  if (Array.isArray(value)) return value.map((item) => relabelIds(item, relabel));
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      out[relabel.get(key) ?? key] = relabelIds(item, relabel);
    }
    return out;
  }
  return value;
}

/**
 * A copy of `state` with every hidden slot re-dealt from its owner's pool,
 * shuffled by `seed`.
 * - Zone sizes and public cards stay. A re-dealt card gets the slot's zone
 *   entry (zone, position, the slot's owner) and only the metadata the
 *   seat's view shows for the slot; the real card's full metadata is dropped.
 * - Reveal windows are only those the seat can see.
 * - `G` fields that name a hidden card (this turn's inked cards, cards a
 *   pending effect looked at, pending trigger events, bag items, ...) are
 *   relabelled to the card dealt into that card's slot, so they name the
 *   slot, never the real hidden card. The slot's position is what the seat
 *   saw happen (a card went into the inkwell, onto the bottom of a deck).
 * - `relabel` maps each real hidden card to the card dealt into its slot, for a move that
 *   names the slot (a choice among facedown ink).
 * - The copy gets its own match id (engine caches are keyed by it), its own
 *   rules seed and no time control.
 */
function sampleDeterminization(
  state: LorcanaMatchState,
  hidden: HiddenInformation,
  seed: string,
  matchID: string,
): { state: LorcanaMatchState; relabel: ReadonlyMap<string, string> } {
  const sampled = structuredClone(state) as LorcanaMatchState;
  const random = createFastRolloutRandom(seed);
  const dealt = new Map<string, string[]>();
  for (const [ownerId, pool] of hidden.pools) {
    const cards = [...pool];
    for (let index = cards.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [cards[index], cards[swap]] = [cards[swap] as string, cards[index] as string];
    }
    dealt.set(ownerId, cards);
  }

  const original = state.ctx.zones.private;
  const zones = sampled.ctx.zones.private;
  const next = new Map<string, number>();
  // The slot's previous card is read only to relabel what names it and to
  // keep the slot's zone entry; it never decides which card is dealt.
  const placements = hidden.slots.map((slot) => {
    const previousId = original.zoneCards[slot.zoneId]?.[slot.index] as string;
    const position = next.get(slot.ownerId) ?? 0;
    next.set(slot.ownerId, position + 1);
    const dealtId = dealt.get(slot.ownerId)?.[position];
    if (dealtId === undefined) {
      throw new Error(`determinization: no card left to deal for '${slot.ownerId}'`);
    }
    return { slot, previousId, dealtId };
  });
  // A slot's previous card may stay undealt (the pool can be larger than the
  // slots), so its zone entry goes too; dealt cards get theirs back below.
  for (const { previousId } of placements) {
    delete zones.cardMeta[previousId];
    delete zones.cardIndex[previousId];
  }
  const relabel = new Map<string, string>();
  for (const { slot, previousId, dealtId } of placements) {
    const cards = zones.zoneCards[slot.zoneId];
    if (cards) cards[slot.index] = dealtId;
    const previousEntry = original.cardIndex[previousId];
    zones.cardIndex[dealtId] = {
      zoneKey: slot.zoneId,
      ...(previousEntry?.index !== undefined ? { index: previousEntry.index } : {}),
      ownerID: slot.ownerId as PlayerId,
      controllerID: slot.ownerId as PlayerId,
    };
    if (slot.meta) {
      zones.cardMeta[dealtId] = structuredClone(slot.meta) as (typeof zones.cardMeta)[string];
    }
    if (previousId !== dealtId) relabel.set(previousId, dealtId);
  }
  sampled.ctx.zones.reveals.active = structuredClone(hidden.reveals);
  if (relabel.size > 0) {
    sampled.G = relabelIds(sampled.G, relabel) as LorcanaMatchState["G"];
    // A card in play names the cards under it, which may be facedown slots.
    for (const meta of Object.values(zones.cardMeta)) {
      if (meta?.cardsUnder) {
        meta.cardsUnder = relabelIds(meta.cardsUnder, relabel) as typeof meta.cardsUnder;
      }
    }
  }
  sampled.ctx.matchID = matchID;
  sampled.ctx.random.seed = seed;
  sampled.ctx.time = { mode: "none" };
  return { state: sampled, relabel };
}

/** A headless server of the same class holding `state`; the real server is untouched. */
export function createDeterminizedServer(
  server: LorcanaServer,
  state: LorcanaMatchState,
  cardsMaps: LorcanaCardsMaps,
  staticResources: MatchStaticResources = server.staticResources,
): LorcanaServer {
  // Built through the instance's own class so this module needs no runtime
  // import of lorcana-server (which imports this module).
  const ServerClass = server.constructor as new (init: LorcanaEngineInit) => LorcanaServer;
  const players = state.ctx.playerIds.map((id) => ({ id }));
  const copy = new ServerClass({
    seed: state.ctx.random.seed,
    matchID: state.ctx.matchID,
    gameID: state.ctx.gameID,
    goingFirst: (state.ctx.status.choosingFirstPlayer ?? players[0]?.id ?? "") as PlayerId,
    cardCatalog: staticResources.cards,
    players,
    cardsMaps,
    staticResources,
    reuseStaticResources: true,
    headless: true,
    _skipInitialization: true,
  });
  copy.restoreAuthoritativeSnapshot({ state, cardsMaps });
  return copy;
}

/**
 * A copy of the server's state as `actorId` might believe it to be: the
 * hidden cards re-dealt by `seed` (see the module comment). Reads the server
 * only.
 */
export function determinizeLorcanaStateForActor(
  server: LorcanaServer,
  actorId: PlayerId,
  seed: number | string,
): LorcanaMatchState {
  return sampleHiddenCards(server, actorId, seed).state;
}

/**
 * Like `determinizeLorcanaStateForActor`, with the map from each real hidden
 * card to the dealt one, and per owner every card the seat has not seen, sorted.
 */
export function sampleHiddenCards(
  server: LorcanaServer,
  actorId: PlayerId,
  seed: number | string,
): ReturnType<typeof sampleDeterminization> & { unseen: ReadonlyMap<string, readonly string[]> } {
  const state = server.getState() as LorcanaMatchState;
  const hidden = readHiddenInformation(server, actorId, server.getCardsMaps());
  return {
    ...sampleDeterminization(
      state,
      hidden,
      String(seed),
      `${state.ctx.matchID}::ismcts:${String(seed)}`,
    ),
    unseen: hidden.pools,
  };
}

/**
 * 1 for a win, 0 for a loss, else the lead over the best opponent still in the game, mapped into
 * [0, 1]. A player who left (CR 9.2.3) has lost and keeps their lore, so it does not count.
 */
function scorePlayout(
  rollout: FastRolloutResult,
  actorId: PlayerId,
  loreToWin: number,
  playersInGame: readonly PlayerId[],
): number {
  if (rollout.winner !== undefined) {
    return rollout.winner === actorId ? 1 : 0;
  }
  if (!playersInGame.includes(actorId)) return 0;
  const own = rollout.lore[actorId] ?? 0;
  let best = 0;
  for (const playerId of playersInGame) {
    if (playerId !== actorId) best = Math.max(best, rollout.lore[playerId] ?? 0);
  }
  const score = 0.5 + (own - best) / (2 * Math.max(1, loreToWin));
  return Math.min(1, Math.max(0, score));
}

/** UCB1 over the legal root moves; an unvisited move first, ties to the earliest. */
function selectRootMove(
  visits: readonly number[],
  rewards: readonly number[],
  legal: readonly boolean[],
  total: number,
  exploration: number,
): number {
  let best = -1;
  let bestScore = Number.NEGATIVE_INFINITY;
  const logTotal = Math.log(Math.max(1, total));
  for (let index = 0; index < visits.length; index += 1) {
    if (!legal[index]) continue;
    const count = visits[index] as number;
    if (count === 0) return index;
    const score = (rewards[index] as number) / count + exploration * Math.sqrt(logTotal / count);
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return best;
}

/**
 * Rank the current actor's moves with ISMCTS and pick one, for a hint or a
 * headless seat. The server is only read: each playout runs on its own
 * determinized copy. Same position + same options = same result.
 */
export function chooseIsmctsMove(
  server: LorcanaServer,
  options: IsmctsSearchOptions,
): IsmctsMoveResult {
  const iterations = options.iterations;
  if (!Number.isInteger(iterations) || iterations <= 0) {
    throw new Error(
      `chooseIsmctsMove: iterations must be a positive integer (got ${String(iterations)})`,
    );
  }
  const actorId = server.getCurrentActorId();
  if (!actorId) {
    return { choice: "pass", stats: [], iterations: 0 };
  }
  const candidates =
    options.candidates ??
    server.enumerateAutomatedActionsForCurrentActor({
      ordering: "enumeration",
      searchCaps: options.searchCaps,
    }).candidates;
  if (candidates.length === 0) {
    return { actorId, choice: "pass", stats: [], iterations: 0 };
  }

  const choices: IsmctsChoice[] = [...candidates, "pass"];
  const visits = choices.map(() => 0);
  const rewards = choices.map(() => 0);
  const legal = choices.map(() => true);
  const passIndex = choices.length - 1;
  const exploration = options.exploration ?? DEFAULT_EXPLORATION;
  const rolloutMaxTurns = options.rolloutMaxTurns ?? DEFAULT_ROLLOUT_MAX_TURNS;
  const rolloutPolicy: FastRolloutPolicy = { kind: options.rolloutPolicy ?? "random" };

  const state = server.getState() as LorcanaMatchState;
  const loreToWin = (state.G as LorcanaG).loreToWin?.[actorId] ?? DEFAULT_LORE_TO_WIN;
  // Public decision context only, so equal seen states search alike.
  const context = `${String(options.seed ?? 0)}|ismcts|${actorId}|${state.ctx.status.turn}|${state.ctx._stateID}`;
  const cardsMaps = server.getCardsMaps();
  const hidden = readHiddenInformation(server, actorId, cardsMaps);

  let completed = 0;
  let attempt = 0;
  while (completed < iterations) {
    const index = selectRootMove(visits, rewards, legal, completed, exploration);
    if (index < 0) break;
    const iterationSeed = `${context}|${attempt}`;
    attempt += 1;
    const sample = sampleDeterminization(
      state,
      hidden,
      `${iterationSeed}|deal`,
      `${state.ctx.matchID}::ismcts:${iterationSeed}`,
    );
    const copy = createDeterminizedServer(server, sample.state, cardsMaps);

    const choice = choices[index] as IsmctsChoice;
    let applied: boolean;
    if (choice === "pass") {
      const passed = copy.fastRollout({
        seed: iterationSeed,
        maxSteps: 1,
        policy: { kind: "custom", choose: () => "pass" },
        searchCaps: options.searchCaps,
      });
      if (passed.passes !== 1) {
        // Passing is refused here (a decision is pending); legality does not
        // depend on hidden cards, so drop it without spending an iteration.
        legal[passIndex] = false;
        continue;
      }
      applied = true;
    } else {
      applied = copy.executeAutomatedActionCandidateForCurrentActor(
        relabelIds(choice, sample.relabel) as typeof choice,
        { actorId },
      ).success;
    }

    let reward = 0;
    if (applied) {
      const rollout = copy.fastRollout({
        seed: `${iterationSeed}|playout`,
        maxTurns: rolloutMaxTurns,
        policy: rolloutPolicy,
        searchCaps: options.searchCaps,
      });
      const { G, ctx } = copy.getState() as LorcanaMatchState;
      const playersInGame = filterPlayersInGame(G as LorcanaG, ctx.playerIds as PlayerId[]);
      reward = scorePlayout(rollout, actorId, loreToWin, playersInGame);
    }
    visits[index] = (visits[index] as number) + 1;
    rewards[index] = (rewards[index] as number) + reward;
    completed += 1;
  }

  let chosen = 0;
  for (let index = 1; index < choices.length; index += 1) {
    if (legal[index] && (visits[index] as number) > (visits[chosen] as number)) chosen = index;
  }
  const stats: IsmctsChoiceStats[] = [];
  choices.forEach((choice, index) => {
    if (!legal[index]) return;
    const count = visits[index] as number;
    stats.push({
      choice,
      visits: count,
      meanReward: count === 0 ? 0 : (rewards[index] as number) / count,
    });
  });
  return { actorId, choice: choices[chosen] as IsmctsChoice, stats, iterations: completed };
}

/**
 * The fast-rollout policy for `{ kind: "ismcts" }`: each decision runs
 * `chooseIsmctsMove` on `server` over the rollout's candidates. Used by
 * `LorcanaServer.fastRollout`; the policy's seed defaults to the rollout's.
 */
export function createIsmctsRolloutPolicy(
  server: LorcanaServer,
  policy: FastRolloutIsmctsPolicy,
  defaults: {
    seed: number | string;
    searchCaps?: AutomatedActionEnumerationOptions["searchCaps"];
  },
): FastRolloutPolicy {
  return {
    kind: "custom",
    choose: (context) =>
      chooseIsmctsMove(server, {
        iterations: policy.iterations,
        seed: policy.seed ?? defaults.seed,
        rolloutMaxTurns: policy.rolloutMaxTurns,
        rolloutPolicy: policy.rolloutPolicy,
        candidates: context.candidates,
        searchCaps: defaults.searchCaps,
      }).choice,
  };
}
