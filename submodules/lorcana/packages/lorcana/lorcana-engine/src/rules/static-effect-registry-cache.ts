/**
 * Static Effect Registry Cache
 *
 * `buildStaticEffectRegistry` reads the whole `G` plus `ctx.status`,
 * `ctx.priority`, `ctx.playerIds` and `ctx.zones.private` (card index, meta,
 * zone lists). `G.staticEffectsVersion` does not change with every one of those
 * inputs, so it cannot key a cache of committed states on its own. Two layers:
 *
 * - Committed states (see `core/runtime/committed-state.ts`): the registry is
 *   kept per `G` object and reused only when `ctx.zones.private`, `ctx.status`,
 *   `ctx.priority`, `ctx.playerIds` and the definition lookup are the same
 *   objects as when it was built. Mutative gives every changed subtree a new
 *   object, so any change to an input misses; undo and restore produce other
 *   objects and never see a newer registry.
 * - Mutative drafts (inside a move): one registry per draft, `_stateID`,
 *   `staticEffectsVersion` and a fingerprint of the inputs a move changes
 *   without a version bump (lore, turn metadata, status, card meta in play...).
 *
 * Move, validation and condition contexts carry `G` and the framework snapshot
 * but not the state object; `getOrBuildMoveContextRegistry` applies the same two
 * layers to those parts, with the draft layer kept per `G`.
 *
 * Any other state is built fresh. Synthetic states (the challenge registry in
 * `challenge-rules.ts`, gain-keyword's `buildFresh`) do not come through here.
 *
 * Setting `LORCANA_STATIC_REGISTRY_VERIFY=1` makes every cache hit also build a
 * fresh registry and throw when the two differ (internal check for simulation
 * runs; off by default, read once at load).
 */

import { isDraft } from "mutative";
import type { CardInstanceId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import {
  getCommittedPartStamp,
  isCommittedState,
  isCommittedStatePart,
} from "../core/runtime/committed-state";
import type { DerivedStateContext } from "./derived-state";
import { buildStaticEffectRegistry, type StaticEffectRegistry } from "./static-effect-registry";

type GetDef = (id: CardInstanceId) => LorcanaCardDefinition | undefined;

type RegistryCacheArgs = {
  state: DerivedStateContext;
  /**
   * Identifies the definition lookup: a registry is reused only for the same
   * key. Use an object that owns the lookup (static resources, the engine).
   */
  definitionsKey: object;
  getDefinitionByInstanceId: GetDef;
};

type CommittedRegistryEntry = {
  /**
   * The marks of `G`, the private zones, status and priority: a state marked for one task only
   * may change before its next mark.
   */
  stamps: readonly (object | undefined)[];
  zonesPrivate: unknown;
  status: unknown;
  priority: unknown;
  playerIds: unknown;
  definitionsKey: object;
  registry: StaticEffectRegistry;
};

type DraftRegistryEntry = {
  zonesPrivate?: unknown;
  stateID: number;
  staticEffectsVersion: number;
  inputs: string;
  definitionsKey: object;
  registry: StaticEffectRegistry;
};

/** Variants kept per `G` (full state, projection state without playerIds, other lookups). */
const MAX_ENTRIES_PER_G = 4;

const committedRegistries = new WeakMap<object, CommittedRegistryEntry[]>();
const draftRegistries = new WeakMap<object, DraftRegistryEntry>();
/** Keyed by the `G` of a move context (a draft, or a state the runtime did not commit). */
const moveContextRegistries = new WeakMap<object, DraftRegistryEntry>();

const VERIFY_ENV_KEY = "LORCANA_STATIC_REGISTRY_VERIFY";

function readVerifyFlag(): boolean {
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
      ?.env;
    return env?.[VERIFY_ENV_KEY] === "1";
  } catch {
    return false;
  }
}

export const verifyRegistryCacheHits = readVerifyFlag();

/** Serializes a registry with Map entries in insertion order and object keys sorted. */
export function serializeStaticEffectRegistry(registry: StaticEffectRegistry): string {
  return JSON.stringify(registry, (_key, value: unknown) => {
    if (value instanceof Map) return { map: [...value.entries()] };
    if (value === undefined) return "<undefined>";
    if (typeof value === "function") return "<function>";
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const record = value as Record<string, unknown>;
      return Object.fromEntries(
        Object.keys(record)
          .sort()
          .map((key) => [key, record[key]]),
      );
    }
    return value;
  });
}

/** Throws when `cached` differs from `fresh`; `label` names the cache layer and key. */
export function assertSameStaticEffectRegistry(
  cached: StaticEffectRegistry,
  fresh: StaticEffectRegistry,
  label: string,
): void {
  const cachedText = serializeStaticEffectRegistry(cached);
  const freshText = serializeStaticEffectRegistry(fresh);
  if (cachedText === freshText) return;
  let index = 0;
  while (index < cachedText.length && cachedText[index] === freshText[index]) index++;
  const start = Math.max(0, index - 80);
  throw new Error(
    `Static effect registry cache served a stale registry (${label}): first difference at ` +
      `character ${index}; cached: …${cachedText.slice(start, index + 120)}; ` +
      `fresh: …${freshText.slice(start, index + 120)}`,
  );
}

function verifyHit(
  args: RegistryCacheArgs,
  cached: StaticEffectRegistry,
  layer: string,
): StaticEffectRegistry {
  if (verifyRegistryCacheHits) {
    const stateID = (args.state.ctx as { _stateID?: unknown })._stateID;
    const version = args.state.G?.staticEffectsVersion;
    assertSameStaticEffectRegistry(
      cached,
      buildStaticEffectRegistry(args.state, args.getDefinitionByInstanceId),
      `${layer}, stateID ${String(stateID)}, staticEffectsVersion ${String(version)}`,
    );
  }
  return cached;
}

/**
 * Registry for a committed state, or for a projection context whose inputs
 * are all taken from `committedState` (the default is `state` itself).
 * Builds fresh when the state is not committed.
 */
export function getOrBuildCommittedStateRegistry(
  args: RegistryCacheArgs & { committedState?: DerivedStateContext },
): StaticEffectRegistry {
  const { state, getDefinitionByInstanceId } = args;
  const committed = args.committedState ?? state;
  const G = state.G as object | undefined;
  const zonesPrivate = state.ctx.zones?.private;
  const { status, priority, playerIds } = state.ctx;
  if (
    !isCommittedState(committed) ||
    typeof G !== "object" ||
    G === null ||
    committed.G !== G ||
    committed.ctx.zones?.private !== zonesPrivate ||
    committed.ctx.status !== status ||
    committed.ctx.priority !== priority ||
    (playerIds !== undefined && committed.ctx.playerIds !== playerIds)
  ) {
    return buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  }

  return getOrBuildCommittedPartsRegistry(args, G);
}

/** Identity-keyed lookup; the caller has checked that `G` and the private zones are committed. */
function getOrBuildCommittedPartsRegistry(
  args: RegistryCacheArgs,
  G: object,
  onLookup?: RegistryLookupListener,
): StaticEffectRegistry {
  const { state, definitionsKey, getDefinitionByInstanceId } = args;
  const zonesPrivate = state.ctx.zones?.private;
  const { status, priority, playerIds } = state.ctx;
  // A loaded state can share its `G` with a committed one and still own its other parts, so
  // each part brings its own stamp.
  const stamps = [G, zonesPrivate, status, priority].map(getCommittedPartStamp);
  let entries = committedRegistries.get(G);
  const hit = entries?.find(
    (entry) =>
      entry.stamps.every((stamp, index) => stamp === stamps[index]) &&
      entry.zonesPrivate === zonesPrivate &&
      entry.status === status &&
      entry.priority === priority &&
      entry.playerIds === playerIds &&
      entry.definitionsKey === definitionsKey,
  );
  if (hit) {
    onLookup?.(true);
    return verifyHit(args, hit.registry, "committed state");
  }

  onLookup?.(false);
  const registry = buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  if (!entries) {
    entries = [];
    committedRegistries.set(G, entries);
  }
  if (entries.length >= MAX_ENTRIES_PER_G) entries.shift();
  entries.push({ stamps, zonesPrivate, status, priority, playerIds, definitionsKey, registry });
  return registry;
}

/**
 * The registry inputs a move can change without bumping `staticEffectsVersion`:
 * lore, ink drops, lore to win, turn metadata, completed turns, challenge state,
 * `ctx.status` (turn, phase, step, turn owner), the priority holder, player
 * order, zone sizes, and the index entry and whole meta of every card in play
 * (cardsUnder, stackParentId, playedViaShift, playedCostType, lastKnownStrength,
 * publicFaceState, ...).
 */
function draftInputFingerprint(state: DerivedStateContext): string {
  const G = state.G as Record<string, unknown> | undefined;
  const zones = state.ctx.zones?.private;
  // Reads the play zones, not the whole card index: every read goes through a draft proxy,
  // and this runs on each registry lookup inside a move.
  const zoneCards = zones?.zoneCards ?? {};
  const inPlay: unknown[] = [];
  const zoneSizes: unknown[] = [];
  for (const zoneKey of Object.keys(zoneCards)) {
    const cards = zoneCards[zoneKey];
    zoneSizes.push(zoneKey, cards?.length ?? 0);
    if (cards && (zoneKey === "play" || zoneKey.startsWith("play:"))) {
      for (const cardId of cards) {
        inPlay.push(cardId, zones?.cardIndex?.[cardId], zones?.cardMeta?.[cardId]);
      }
    }
  }
  return JSON.stringify([
    G?.lore,
    G?.inkDrops,
    G?.loreToWin,
    G?.turnMetadata,
    G?.turnsCompletedByPlayer,
    G?.challengeState,
    state.ctx.status,
    state.ctx.priority?.holder,
    state.ctx.playerIds,
    zoneSizes,
    inPlay,
  ]);
}

/**
 * Registry for a Mutative draft, reused while the draft's `_stateID`,
 * `staticEffectsVersion` and the inputs that change without a version bump
 * (`draftInputFingerprint`) stay the same. Builds fresh for any other state.
 */
export function getOrBuildDraftStateRegistry(args: RegistryCacheArgs): StaticEffectRegistry {
  const { state, definitionsKey, getDefinitionByInstanceId } = args;
  const stateID = (state.ctx as { _stateID?: unknown })._stateID;
  const staticEffectsVersion = state.G?.staticEffectsVersion;
  if (!isDraft(state) || typeof stateID !== "number" || typeof staticEffectsVersion !== "number") {
    return buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  }

  const inputs = draftInputFingerprint(state);
  const entry = draftRegistries.get(state);
  if (
    entry &&
    entry.stateID === stateID &&
    entry.staticEffectsVersion === staticEffectsVersion &&
    entry.definitionsKey === definitionsKey &&
    entry.inputs === inputs
  ) {
    return verifyHit(args, entry.registry, "move draft");
  }

  const registry = buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  draftRegistries.set(state, { stateID, staticEffectsVersion, inputs, definitionsKey, registry });
  return registry;
}

/** Told whether a move-context lookup was served from the cache. */
export type RegistryLookupListener = (hit: boolean) => void;

/**
 * Registry for a move, validation or condition context, whose `state` is a
 * projection built from the context's `G` and framework snapshot. Uses the
 * committed-state layer when both `G` and the private zones are committed.
 * Otherwise keeps one registry per `G`, reused while `stateID`,
 * `staticEffectsVersion` and `draftInputFingerprint` stay the same.
 */
export function getOrBuildMoveContextRegistry(
  args: RegistryCacheArgs & { stateID: number; onLookup?: RegistryLookupListener },
): StaticEffectRegistry {
  const { state, definitionsKey, getDefinitionByInstanceId, stateID, onLookup } = args;
  const G = state.G as object | undefined;
  const zonesPrivate = state.ctx.zones?.private;
  const staticEffectsVersion = state.G?.staticEffectsVersion;
  if (typeof G !== "object" || G === null) {
    onLookup?.(false);
    return buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  }
  if (isCommittedStatePart(G) && isCommittedStatePart(zonesPrivate)) {
    return getOrBuildCommittedPartsRegistry(args, G, onLookup);
  }
  if (typeof staticEffectsVersion !== "number") {
    onLookup?.(false);
    return buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  }

  const inputs = draftInputFingerprint(state);
  const entry = moveContextRegistries.get(G);
  if (
    entry &&
    entry.zonesPrivate === zonesPrivate &&
    entry.stateID === stateID &&
    entry.staticEffectsVersion === staticEffectsVersion &&
    entry.definitionsKey === definitionsKey &&
    entry.inputs === inputs
  ) {
    onLookup?.(true);
    return verifyHit(args, entry.registry, "move context");
  }

  onLookup?.(false);
  const registry = buildStaticEffectRegistry(state, getDefinitionByInstanceId);
  moveContextRegistries.set(G, {
    zonesPrivate,
    stateID,
    staticEffectsVersion,
    inputs,
    definitionsKey,
    registry,
  });
  return registry;
}

/** Committed-state layer for committed states, draft layer for drafts, fresh otherwise. */
export function getOrBuildStaticEffectRegistry(args: RegistryCacheArgs): StaticEffectRegistry {
  return isCommittedState(args.state)
    ? getOrBuildCommittedStateRegistry(args)
    : getOrBuildDraftStateRegistry(args);
}
