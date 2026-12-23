/**
 * Move Registry Cache
 *
 * Provides the static effect registry for use in move execution, shared by the
 * restriction/stat calls that see the same state.
 *
 * Usage:
 *   const registry = getOrBuildMoveRegistry(ctx);
 *   // Pass registry to hasStaticCardRestriction / hasStaticPlayerRestriction / etc.
 */

import type { CardInstanceId, DeepReadonly, FrameworkStateSnapshot } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { StaticEffectRegistry } from "../../rules/static-effect-registry";
import type { DerivedStateContext } from "../../rules/derived-state";
import { buildStaticEffectRegistry } from "../../rules/static-effect-registry";
import { createProjectionState } from "../../rules/derived-state";
import { getOrBuildMoveContextRegistry } from "../../rules/static-effect-registry-cache";
import { getCardQueryRuntimeInternals, type CardQueryAPI } from "../../core/runtime/card-runtime";
import {
  DEFAULT_DEBUG_OBSERVER,
  type CacheObserver,
  type StateScopedValueCacheStats,
} from "../../core/runtime/state-scoped-value-cache";
import type { LorcanaMatchState } from "../../types";

/**
 * Minimum context shape needed to build a registry in move execution.
 * G is typed as DerivedStateContext["G"] to accept both mutable LorcanaG
 * and the DeepReadonly variants produced by move/validation/enumeration contexts.
 */
export type MoveRegistryCtx = {
  framework: { state: FrameworkStateSnapshot };
  G: DerivedStateContext["G"];
  cards: { getDefinition: (id: CardInstanceId) => LorcanaCardDefinition | undefined };
};

const LABEL = "move-registry";
const CARD_KEY = "__registry__";
let observer: CacheObserver = DEFAULT_DEBUG_OBSERVER;
let stats: StateScopedValueCacheStats = { stateID: null, hits: 0, misses: 0, buildTimeMs: 0 };

/** Counts lookups per `stateID`; a new `stateID` closes the previous window. */
function openStatsWindow(stateID: number): void {
  if (stats.stateID === stateID) return;
  observer.onEvict?.(LABEL, stats.stateID, stateID, { ...stats });
  stats = { stateID, hits: 0, misses: 0, buildTimeMs: 0 };
}

/**
 * Returns the static effect registry for the current state, building it once
 * and serving later calls from the cache until one of its inputs changes.
 *
 * `G.staticEffectsVersion` alone cannot key the cache: lore, turn metadata and
 * other inputs change without a version bump, and an undone state or another
 * engine with the same match ID can reach the same version. The key is the
 * identity of the context's `G` and private zones, plus a fingerprint of those
 * inputs inside a move (see `rules/static-effect-registry-cache.ts`).
 */
export function getOrBuildMoveRegistry(ctx: MoveRegistryCtx): StaticEffectRegistry {
  const getDefinition = (id: CardInstanceId) => ctx.cards.getDefinition(id);
  const state = createProjectionState(ctx.framework.state, ctx.G);
  const stateID = ctx.framework.state.stateID;
  // Low-level mock contexts (e.g. createTestContext in unit tests) do not provide a stateID.
  // Without a valid numeric stateID we cannot safely key into the cache, so always build fresh.
  if (typeof stateID !== "number" || !Number.isFinite(stateID)) {
    return buildStaticEffectRegistry(state, getDefinition);
  }

  openStatsWindow(stateID);
  let missedAt: number | undefined;
  const registry = getOrBuildMoveContextRegistry({
    state,
    stateID,
    // The static resources own the lookup; a mock context is known by its lookup function.
    definitionsKey:
      getCardQueryRuntimeInternals(ctx.cards as unknown as CardQueryAPI)?.staticResources ??
      ctx.cards.getDefinition,
    getDefinitionByInstanceId: getDefinition,
    onLookup: (hit) => {
      if (hit) {
        stats.hits += 1;
        observer.onHit?.(LABEL, CARD_KEY, stateID);
      } else {
        missedAt = performance.now();
      }
    },
  });
  if (missedAt !== undefined) {
    const buildMs = performance.now() - missedAt;
    stats.misses += 1;
    stats.buildTimeMs += buildMs;
    observer.onMiss?.(LABEL, CARD_KEY, stateID, buildMs);
  }
  return registry;
}

/**
 * Builds a fresh static effect registry from a raw match state (for non-move contexts
 * such as lorcana-engine-base.ts or automation/planner.ts that have access to the full
 * authoritative state but not a FrameworkStateSnapshot).
 */
export function buildRegistryFromMatchState(
  matchState: DeepReadonly<LorcanaMatchState>,
  getDefinitionByInstanceId: (id: CardInstanceId) => LorcanaCardDefinition | undefined,
): StaticEffectRegistry {
  return buildStaticEffectRegistry(matchState, getDefinitionByInstanceId);
}

/** Replace the observer that receives the hits, misses and per-`stateID` totals of this cache. */
export function setMoveRegistryCacheObserver(next: CacheObserver): void {
  observer = next;
}

/** Hits, misses and build time of the current `stateID` window. */
export function getMoveRegistryCacheStats(): StateScopedValueCacheStats {
  return { ...stats };
}
