// A small seeded game and the means to swap what a seat cannot see, for the tests of bots that search.
import { expect } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import type { LorcanaServer } from "../lorcana-server";
import { PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "../testing";
import type { LorcanaMatchState } from "../types";
import { createLorcanaMatchTemplate } from "./headless-match";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `ismcts-card-${index}`,
    name: `Ismcts Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);
export const CATALOG = createRecordCardCatalog(
  "ismcts-cards",
  Object.fromEntries(ROSTER.map((card) => [card.id, card])),
);
const DECKS = [PLAYER_ONE, PLAYER_TWO].map((playerId, offset) => ({
  playerId: playerId as PlayerId,
  cards: Array.from(
    { length: 40 },
    (_, index) => ROSTER[(index * 3 + offset * 5) % ROSTER.length]!.id,
  ),
}));
export const template = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks: DECKS });
export const definitionOf = (instanceId: string) =>
  template.staticResources.instances.get(instanceId)!.definitionId;

/** A server at the start of turn `untilTurn + 1`, after a seeded "first" rollout. */
export function midGame(seed: string, matchID: string, untilTurn = 2): LorcanaServer {
  const server = template.createServer({ seed, matchID });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
  server.fastRollout({ seed, untilTurn, policy: { kind: "first" } });
  return server;
}

/** `value` with every string and key named in `relabel` replaced. */
function relabelDeep(value: unknown, relabel: ReadonlyMap<string, string>): unknown {
  if (typeof value === "string") return relabel.get(value) ?? value;
  if (Array.isArray(value)) return value.map((item) => relabelDeep(item, relabel));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        relabel.get(key) ?? key,
        relabelDeep(item, relabel),
      ]),
    );
  }
  return value;
}

/**
 * Move the cards the actor cannot see between slots, changing nothing it sees:
 * a relabelling of instance ids across the whole state, so each card takes
 * the other's position, zone entry, slot metadata and history.
 * - The opponent's hand trades with the bottom of its deck.
 * - The opponent's face-down inkwell trades with the top of its deck.
 * - The actor's face-down inkwell trades with the bottom of its deck.
 * - The rest of the actor's deck is rotated by one (a new deck order).
 */
export function moveHiddenCards(
  state: LorcanaMatchState,
  actorId: string,
  opponentId: string,
  known: ReadonlySet<string>,
): LorcanaMatchState {
  const zone = (id: string) =>
    (state.ctx.zones.private.zoneCards[id] ?? []).filter((card) => !known.has(card));
  const relabel = new Map<string, string>();
  const swap = (a: string, b: string) => {
    relabel.set(a, b);
    relabel.set(b, a);
  };
  const opponentDeck = zone(`deck:${opponentId}`);
  const opponentHand = zone(`hand:${opponentId}`);
  const opponentInk = zone(`inkwell:${opponentId}`);
  opponentHand.forEach((card, index) => swap(card, opponentDeck[opponentDeck.length - 1 - index]!));
  opponentInk.forEach((card, index) => swap(card, opponentDeck[index]!));
  const actorDeck = zone(`deck:${actorId}`);
  const actorInk = zone(`inkwell:${actorId}`);
  actorInk.forEach((card, index) => swap(card, actorDeck[actorDeck.length - 1 - index]!));
  const rest = actorDeck.slice(0, actorDeck.length - actorInk.length);
  rest.forEach((card, index) => relabel.set(card, rest[(index + 1) % rest.length]!));
  return relabelDeep(state, relabel) as LorcanaMatchState;
}

/** The instance ids the actor's view names (public cards, its hand, reveals it can see). */
export function knownToActor(server: LorcanaServer, actorId: string): Set<string> {
  const visible = server.getRuntime().getFilteredView({ role: "player", playerID: actorId }).ctx
    .zones.private;
  const isInstance = (id: string) => template.staticResources.instances.get(id) !== undefined;
  return new Set(
    [
      ...Object.values(visible?.zoneCards ?? {}).flat(),
      ...Object.keys(visible?.cardIndex ?? {}),
    ].filter(isInstance),
  );
}

/** A second server holding `state` under its own match id. */
export function serverWithState(state: LorcanaMatchState, matchID: string): LorcanaServer {
  const server = template.createServer({ seed: matchID, matchID });
  server.restoreAuthoritativeSnapshot({
    state: { ...state, ctx: { ...state.ctx, matchID } },
    cardsMaps: template.cardsMaps as never,
  });
  return server;
}

/**
 * The same seen position against another deck: every card of `opponentId` that
 * is not in `known` is a different card.
 */
export function serverWithOtherDeck(
  state: LorcanaMatchState,
  opponentId: string,
  known: ReadonlySet<string>,
  matchID: string,
): LorcanaServer {
  const decks = DECKS.map((deck) => {
    if (deck.playerId !== opponentId) return deck;
    const ids = (template.cardsMaps as { owners: Record<string, string[]> }).owners[opponentId]!;
    const cards = ids.map((id) => {
      const index = ROSTER.findIndex((card) => card.id === definitionOf(id));
      return ROSTER[known.has(id) ? index : (index + 3) % ROSTER.length]!.id;
    });
    return { ...deck, cards };
  });
  const other = createLorcanaMatchTemplate({ cardCatalog: CATALOG, decks });
  expect(Object.keys(other.cardsMaps.cardInstances).sort()).toEqual(
    Object.keys(template.cardsMaps.cardInstances).sort(),
  );
  const server = other.createServer({ seed: matchID, matchID });
  server.restoreAuthoritativeSnapshot({
    state: { ...state, ctx: { ...state.ctx, matchID } },
    cardsMaps: other.cardsMaps as never,
  });
  return server;
}
