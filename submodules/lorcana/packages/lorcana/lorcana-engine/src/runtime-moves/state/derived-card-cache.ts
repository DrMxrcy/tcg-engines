import type { CardInstanceId, PlayerId } from "#core";
import { getCommittedStateStamp } from "../../core/runtime/committed-state";
import type { StateScopedValueCache } from "../../core/runtime/state-scoped-value-cache";
import { getOrBuildStateScopedValue } from "../../core/runtime/state-scoped-value-cache";
import { projectLorcanaCardDerived } from "../../projection/card-derived";
import type { DerivedStateContext } from "../../rules/derived-state";
import type { StaticEffectRegistry } from "../../rules/static-effect-registry";
import { verifyRegistryCacheHits } from "../../rules/static-effect-registry-cache";
import type {
  LorcanaCardDefinition,
  LorcanaCardMeta,
  ProjectedLorcanaCardDerived,
} from "../../types";

type CommittedProjections = {
  stamp: object;
  /** By actor, then by card instance. */
  byActor: Map<string | undefined, Map<string, ProjectedLorcanaCardDerived>>;
};

/** The projections of the committed state read last, per match. */
const committedProjections = new WeakMap<object, CommittedProjections>();

/**
 * The projection of a card in a committed state, built once per actor. The runtime never changes
 * a committed state, so its mark (see `core/runtime/committed-state.ts`) stands for every input;
 * undo and restore give another mark. Any other state, such as a move draft, is built fresh.
 */
export function getOrBuildCommittedCardProjection(args: {
  state: object;
  staticResources: object;
  actorPlayerId: string | undefined;
  cardInstanceId: string;
  build: () => ProjectedLorcanaCardDerived;
}): ProjectedLorcanaCardDerived {
  const stamp = getCommittedStateStamp(args.state);
  if (!stamp) return args.build();

  let entry = committedProjections.get(args.staticResources);
  if (entry?.stamp !== stamp) {
    entry = { stamp, byActor: new Map() };
    committedProjections.set(args.staticResources, entry);
  }
  let byCard = entry.byActor.get(args.actorPlayerId);
  if (!byCard) {
    byCard = new Map();
    entry.byActor.set(args.actorPlayerId, byCard);
  }
  const cached = byCard.get(args.cardInstanceId);
  if (cached) {
    if (verifyRegistryCacheHits) {
      const fresh = JSON.stringify(args.build());
      if (JSON.stringify(cached) !== fresh) {
        throw new Error(`Card projection cache served a stale ${args.cardInstanceId}: ${fresh}`);
      }
    }
    return cached;
  }
  const projected = args.build();
  byCard.set(args.cardInstanceId, projected);
  return projected;
}

export function getOrBuildDerivedLorcanaCardProjection(args: {
  runtimeCardCache?: StateScopedValueCache<ProjectedLorcanaCardDerived>;
  stateID: number;
  definition?: LorcanaCardDefinition;
  meta?: LorcanaCardMeta;
  state: DerivedStateContext;
  cardInstanceId?: CardInstanceId;
  ownerID?: PlayerId;
  controllerID?: PlayerId;
  zoneID?: string;
  actorPlayerId?: PlayerId;
  getDefinitionByInstanceId: (cardId: CardInstanceId) => LorcanaCardDefinition | undefined;
  registry: StaticEffectRegistry | undefined;
  /**
   * Lazily supplies the registry when `registry` is undefined. Called only when
   * the projection is actually built (a cache miss), so a cached projection
   * never pays for a registry build.
   */
  getRegistry?: () => StaticEffectRegistry | undefined;
}): ProjectedLorcanaCardDerived {
  const buildProjection = () =>
    projectLorcanaCardDerived({
      definition: args.definition,
      meta: args.meta,
      state: args.state,
      cardInstanceId: args.cardInstanceId,
      ownerID: args.ownerID,
      controllerID: args.controllerID,
      zoneID: args.zoneID,
      actorPlayerId: args.actorPlayerId,
      getDefinitionByInstanceId: args.getDefinitionByInstanceId,
      registry: args.registry ?? args.getRegistry?.(),
    });

  if (!args.runtimeCardCache || !args.cardInstanceId) {
    return buildProjection();
  }

  return getOrBuildStateScopedValue({
    cache: args.runtimeCardCache,
    stateID: args.stateID,
    actorKey: args.actorPlayerId,
    cardId: args.cardInstanceId,
    build: buildProjection,
  });
}
