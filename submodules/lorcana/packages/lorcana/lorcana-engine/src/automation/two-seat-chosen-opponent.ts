import type { CardInstanceId } from "#core";
import { stripChosenOpponentWrappers } from "../runtime-moves/resolution/action-effects/chosen-opponent";

type PlanningAdapterLike = {
  authoritativeHints?: { bagItems: readonly unknown[]; pendingEffects: readonly unknown[] };
  getDefinitionByInstanceId(cardId: CardInstanceId): unknown;
  state: {
    ctx: { playerIds: readonly unknown[] };
    G: {
      pendingEffects?: readonly unknown[];
      triggeredAbilities: { bag: { items?: readonly unknown[] } };
    };
  };
  staticResources: { cards: { get(definitionId: string): unknown } };
};

/**
 * Plan 146: with two seats the runtime resolves a "chosen opponent" wrapper as its
 * child, so automation must read the same child everywhere (definitions, bag and
 * pending effects) to plan exactly as for the printed effect. Three or more seats:
 * the adapter is returned unchanged.
 */
export function toTwoSeatPlanningAdapter<T extends PlanningAdapterLike>(adapter: T): T {
  if (adapter.state.ctx.playerIds.length > 2) return adapter;
  const cards = adapter.staticResources.cards;
  const strippedCards = Object.create(cards) as typeof cards;
  strippedCards.get = (definitionId: string) =>
    stripChosenOpponentWrappers(cards.get(definitionId));
  const G = adapter.state.G;
  const bagItems = stripChosenOpponentWrappers(G.triggeredAbilities.bag.items);
  const pendingEffects = stripChosenOpponentWrappers(G.pendingEffects);
  const state =
    bagItems === G.triggeredAbilities.bag.items && pendingEffects === G.pendingEffects
      ? adapter.state
      : {
          ...adapter.state,
          G: {
            ...G,
            pendingEffects,
            triggeredAbilities: {
              ...G.triggeredAbilities,
              bag: { ...G.triggeredAbilities.bag, items: bagItems },
            },
          },
        };
  const hints = adapter.authoritativeHints;
  return {
    ...adapter,
    authoritativeHints: hints && {
      ...hints,
      bagItems: stripChosenOpponentWrappers(hints.bagItems),
      pendingEffects: stripChosenOpponentWrappers(hints.pendingEffects),
      ...("state" in hints && hints.state === adapter.state ? { state } : {}),
    },
    getDefinitionByInstanceId: (cardId: CardInstanceId) =>
      stripChosenOpponentWrappers(adapter.getDefinitionByInstanceId(cardId)),
    state,
    staticResources: { ...adapter.staticResources, cards: strippedCards },
  };
}
