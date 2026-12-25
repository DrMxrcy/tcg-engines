/**
 * What a player's connection gets, and how its client reads it: every card is there, so rules
 * that count cards work, and the ones the player can't identify are slots without a name.
 */

import type { FilteredMatchView, MatchState, MatchStaticResources, ViewRoleContext } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { LorcanaMatchState } from "../types";
import { isDeckZoneKey } from "./card-visibility";
import { getOfferedCardIds, isUnseenInk } from "./project-board";

const HIDDEN_DEFINITION_ID = "hidden:card";

function renameIds<T>(value: T, names: ReadonlyMap<string, string>): T {
  if (typeof value === "string") return (names.get(value) ?? value) as T;
  if (Array.isArray(value)) return value.map((entry) => renameIds(entry, names)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [names.get(key) ?? key, renameIds(child, names)]),
  ) as T;
}

/**
 * The viewer's filtered view with the cards it leaves out put back as `hidden:<zone>:<owner>:<n>`,
 * the id the projected board gives that slot. The owner's ink keeps its id, as on their board.
 */
export function buildConnectionState(
  state: LorcanaMatchState,
  view: FilteredMatchView,
  roleCtx: ViewRoleContext,
): MatchState {
  const shown = view.ctx.zones.private;
  if (roleCtx.role === "judge" || !shown) return state as unknown as MatchState;

  const source = state.ctx.zones.private;
  const offered = getOfferedCardIds(state, roleCtx);
  const isOwnInk = (cardId: string, zoneKey: string) =>
    roleCtx.role === "player" &&
    zoneKey === `inkwell:${roleCtx.playerID}` &&
    !isUnseenInk(state, roleCtx, cardId);

  const zoneCards: Record<string, string[]> = {};
  const cardIndex: Record<string, unknown> = {};
  const ownInk = new Map<string, string>();

  for (const [zoneKey, cardIds] of Object.entries(source.zoneCards)) {
    const isDeck = isDeckZoneKey(zoneKey);
    const isKnown = (cardId: string) => cardId in shown.cardIndex || isOwnInk(cardId, zoneKey);
    // Where an offered card is in a deck is secret, so the offered ones are on top, sorted.
    const found = isDeck
      ? cardIds.filter((cardId) => offered.has(cardId) && !isKnown(cardId)).sort()
      : [];
    const names = [...cardIds] as string[];
    for (let index = names.length - 1; index >= 0; index--) {
      const cardId = names[index]!;
      if (isKnown(cardId) || (!isDeck && offered.has(cardId))) continue;
      names[index] = found.pop() ?? `hidden:${zoneKey}:${index}`;
    }
    zoneCards[zoneKey] = names;
    for (const [index, name] of names.entries()) {
      const cardId = cardIds[index]!;
      const { ownerID, controllerID } = source.cardIndex[cardId] ?? {};
      cardIndex[name] = shown.cardIndex[name] ?? { zoneKey, index, ownerID, controllerID };
      if (name === cardId && isOwnInk(cardId, zoneKey)) {
        ownInk.set(`hidden:${zoneKey}:${index}`, cardId);
      }
    }
  }

  // The board lists effects in the order of the known cards here. The slots come after them, in
  // zone order: their place in the full state would tell cards apart.
  const cardMeta: Record<string, unknown> = {};
  for (const cardId of [...Object.keys(source.cardMeta), ...Object.keys(cardIndex)]) {
    const { zoneKey, index } = (cardIndex[cardId] ?? {}) as { zoneKey?: string; index?: number };
    const meta = shown.cardMeta[cardId] ?? shown.cardMeta[`hidden:${zoneKey}:${index}`];
    if (cardId in cardIndex && meta) cardMeta[cardId] ??= meta;
  }

  return {
    G: renameIds(view.G, ownInk),
    ctx: {
      ...view.ctx,
      zones: { ...view.ctx.zones, private: { ...shown, zoneCards, cardIndex, cardMeta } },
    },
  } as unknown as MatchState;
}

/** A client's cards: a hidden one is a card of its owner without a name, a type or abilities. */
export function withHiddenCards(resources: MatchStaticResources): MatchStaticResources {
  const { cards, instances } = resources;
  const hiddenDefinition = {
    id: HIDDEN_DEFINITION_ID,
    name: "",
    cardType: "hidden",
    cost: 0,
    inkType: [],
    inkable: false,
    abilities: [],
  } as unknown as LorcanaCardDefinition;
  return {
    ...resources,
    cards: {
      ref: cards.ref,
      get: (id) => (id === HIDDEN_DEFINITION_ID ? hiddenDefinition : cards.get(id)),
      has: (id) => id === HIDDEN_DEFINITION_ID || cards.has(id),
    },
    instances: {
      ref: instances.ref,
      get: (instanceId) => {
        const record = instances.get(instanceId);
        if (record || !instanceId?.startsWith("hidden:")) return record;
        const ownerID = /^hidden:[^:]+:(.+):\d+$/.exec(instanceId)?.[1] ?? "";
        return { instanceId, definitionId: HIDDEN_DEFINITION_ID, ownerID };
      },
      has: (instanceId) => instances.has(instanceId),
      ...(instances.entries ? { entries: () => instances.entries!() } : {}),
    },
  };
}
